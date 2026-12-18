using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net.Http;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using System.Collections.Generic;
using Microsoft.Win32;

static class Native {
    [StructLayout(LayoutKind.Sequential)] public struct LASTINPUTINFO { public uint cbSize; public uint dwTime; }
    [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref LASTINPUTINFO info);
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hwnd, out uint pid);
    [DllImport("user32.dll", SetLastError=true)] static extern IntPtr OpenInputDesktop(uint flags, bool inherit, uint access);
    [DllImport("user32.dll")] static extern bool SwitchDesktop(IntPtr desktop);
    [DllImport("user32.dll")] static extern bool CloseDesktop(IntPtr desktop);
    public static uint IdleSeconds() { var info = new LASTINPUTINFO { cbSize = (uint)Marshal.SizeOf(typeof(LASTINPUTINFO)) }; if (!GetLastInputInfo(ref info)) return 0; return unchecked((uint)Environment.TickCount - info.dwTime) / 1000; }
    public static bool Locked() { IntPtr desktop = OpenInputDesktop(0, false, 0x0100); if (desktop == IntPtr.Zero) return true; try { return !SwitchDesktop(desktop); } finally { CloseDesktop(desktop); } }
    public static string App() { try { uint pid; GetWindowThreadProcessId(GetForegroundWindow(), out pid); using(var process = Process.GetProcessById((int)pid)) { var name = process.ProcessName; return Rules.App(name, name.Equals("ChatGPT", StringComparison.OrdinalIgnoreCase) ? process.MainModule.FileName : null); } } catch { return null; } }
}
static class Rules {
    public static string App(string process, string executable = null) {
        if(process.Equals("ChatGPT", StringComparison.OrdinalIgnoreCase) && executable != null && executable.IndexOf(@"\WindowsApps\OpenAI.Codex_", StringComparison.OrdinalIgnoreCase) >= 0) return "Codex";
        switch(process.ToLowerInvariant()) { case "codex": return "Codex"; case "claude": return "Claude"; case "antigravity": return "Antigravity"; case "code": return "VS Code"; default: return null; }
    }
    public static string Status(bool paused, bool locked, uint idle, string app) { return paused ? "offline" : locked ? "away" : idle >= 300 ? "afk" : app != null ? "working" : "online"; }
}
class Config { public string endpoint { get; set; } public string protectedToken { get; set; } }
class Tracker : ApplicationContext {
    readonly NotifyIcon icon;
    readonly System.Windows.Forms.Timer timer = new System.Windows.Forms.Timer();
    readonly HttpClient client = new HttpClient { Timeout = TimeSpan.FromSeconds(8) };
    readonly string endpoint, token;
    readonly JavaScriptSerializer json = new JavaScriptSerializer();
    bool paused, sending, exiting;
    string last = "";
    DateTime sent = DateTime.MinValue;
    ChatService chat;
    ChatInbox inbox;
    bool pollingInbox;
    DateTime nextInboxPoll=DateTime.MinValue;
    string notificationThread;
    Dictionary<string,int> notified=new Dictionary<string,int>();
    readonly string notificationFile=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"notifications.json");
    readonly Control dispatcher=new Control();
    readonly EventWaitHandle openSignal=new EventWaitHandle(false,EventResetMode.AutoReset,"Local\\SushantInboxOpen");
    RegisteredWaitHandle signalWait;
    MessageAlert messageAlert;
    bool soundEnabled=true,popupEnabled=true;
    readonly string preferenceFile=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"alert-preferences.json");
    public Tracker() {
        var config = json.Deserialize<Config>(File.ReadAllText(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "config.json")));
        var uri = new Uri(config.endpoint);
        if (uri.Scheme != "https" && !uri.IsLoopback) throw new Exception("HTTPS endpoint required.");
        endpoint = config.endpoint;
        token = Encoding.UTF8.GetString(ProtectedData.Unprotect(Convert.FromBase64String(config.protectedToken), null, DataProtectionScope.CurrentUser));
        var menu = new ContextMenuStrip();
        try{if(File.Exists(preferenceFile)){var prefs=json.Deserialize<Dictionary<string,bool>>(File.ReadAllText(preferenceFile));if(prefs.ContainsKey("sound"))soundEnabled=prefs["sound"];if(prefs.ContainsKey("popup"))popupEnabled=prefs["popup"];}}catch{}
        chat=new ChatService(client,endpoint,token);
        try{if(File.Exists(notificationFile))notified=json.Deserialize<Dictionary<string,int>>(File.ReadAllText(notificationFile));}catch{}
        menu.Items.Add("Website inbox", null, async(s,e)=>await OpenInbox());
        menu.Items.Add(new ToolStripSeparator());
        var soundOption=new ToolStripMenuItem("Message sound"){CheckOnClick=true,Checked=soundEnabled};soundOption.CheckedChanged+=(s,e)=>{soundEnabled=soundOption.Checked;SaveAlertPreferences();};menu.Items.Add(soundOption);
        var popupOption=new ToolStripMenuItem("Desktop message popups"){CheckOnClick=true,Checked=popupEnabled};popupOption.CheckedChanged+=(s,e)=>{popupEnabled=popupOption.Checked;SaveAlertPreferences();};menu.Items.Add(popupOption);
        var pause = new ToolStripMenuItem("Pause sharing / appear offline") { CheckOnClick = true };
        pause.CheckedChanged += async (s,e) => { paused = pause.Checked; last = ""; await Publish(); };
        menu.Items.Add(pause);
        var startup = new ToolStripMenuItem("Start with Windows") { CheckOnClick = true, Checked = StartupEnabled() };
        startup.CheckedChanged += (s,e) => SetStartup(startup.Checked);
        menu.Items.Add(startup);
        menu.Items.Add("Open portfolio", null, (s,e) => Process.Start("https://sushant.coneiz.com/#top"));
        menu.Items.Add("Quit", null, async (s,e) => { exiting = true; paused = true; timer.Stop(); last = ""; for(int i=0; sending && i<20; i++) await Task.Delay(100); await Publish(); icon.Visible = false; ExitThread(); });
        icon = new NotifyIcon { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath), Text = "Sushant Inbox — connecting", ContextMenuStrip = menu, Visible = true };
        var handle=dispatcher.Handle;
        signalWait=ThreadPool.RegisterWaitForSingleObject(openSignal,(s,t)=>{if(!exiting&&!dispatcher.IsDisposed)try{dispatcher.BeginInvoke(new Action(async()=>await OpenInbox()));}catch{}},null,Timeout.Infinite,false);
        try{DesktopNotifications.OnOpen(id=>{if(!exiting&&!dispatcher.IsDisposed)try{dispatcher.BeginInvoke(new Action(async()=>{await OpenInbox();if(inbox!=null&&id!=null)inbox.SelectThread(id);}));}catch{}});}catch{}
        icon.DoubleClick+=async(s,e)=>await OpenInbox();
        icon.BalloonTipClicked+=async(s,e)=>{await OpenInbox();if(inbox!=null&&notificationThread!=null)inbox.SelectThread(notificationThread);};
        timer.Interval = 5000;
        timer.Tick += async (s,e) => { if (!exiting) { var update=Publish();await PollInbox();await update; } };
        timer.Start();
    }
    public void OpenOnLaunch(){EventHandler once=null;once=async(s,e)=>{Application.Idle-=once;await OpenInbox();};Application.Idle+=once;}
    void SaveAlertPreferences(){try{File.WriteAllText(preferenceFile,json.Serialize(new{sound=soundEnabled,popup=popupEnabled}));}catch{}}
    void NotifyMessage(int count,string thread,bool test=false){
        string state;bool shown=DesktopNotifications.Show(thread,test?"Your inbox notifications are connected":"Someone messaged you",test?"New website messages will appear here. Click to open your inbox.":count==1?"A new message on your portfolio. Click to reply.":count+" conversations have new messages. Click to reply.",out state);
        bool interrupt=test||MessageSound.CanInterrupt();bool played=false,displayed=false;
        if(interrupt&&(popupEnabled||test)){if(messageAlert!=null&&!messageAlert.IsDisposed)messageAlert.Close();messageAlert=new MessageAlert(test?"Notification test":"Someone messaged you",test?"This is your desktop popup and message chime.":count==1?"A new message from your portfolio.":count+" conversations have new messages.",async()=>{await OpenInbox();if(inbox!=null&&thread!=null)inbox.SelectThread(thread);});messageAlert.Show();displayed=messageAlert.Visible;}
        if(interrupt&&(soundEnabled||test))played=MessageSound.Play();
        if(inbox!=null&&!inbox.IsDisposed){inbox.SetNotificationStatus(!interrupt?"Alert kept in inbox while Windows is busy or locked.":"Desktop popup "+(displayed?"visible":"off")+" · Chime "+(played?"queued":"off/unavailable")+" · Windows copy "+(shown?"accepted":state));if(!test)inbox.ShowNotice("New website message — select a conversation to reply");}
    }
    async Task OpenInbox(){if(inbox==null||inbox.IsDisposed){inbox=new ChatInbox(chat);inbox.TestNotification+=()=>NotifyMessage(1,null,true);}inbox.Show();if(inbox.WindowState==FormWindowState.Minimized)inbox.WindowState=FormWindowState.Normal;inbox.Activate();await PollInbox(true);}
    async Task PollInbox(bool force=false){
        if(pollingInbox||(!force&&DateTime.UtcNow<nextInboxPoll))return;pollingInbox=true;nextInboxPoll=DateTime.UtcNow.AddSeconds(5);
        try{
            var threads=await chat.Threads();int count=0;string first=null;
            foreach(var thread in threads){int seen;notified.TryGetValue(thread.id,out seen);if(thread.lastVisitorSeq>thread.lastReadSeq&&thread.lastVisitorSeq>seen){count++;if(first==null)first=thread.id;}notified[thread.id]=Math.Max(seen,thread.lastVisitorSeq);}
            if(count>0){notificationThread=first;NotifyMessage(count,first);try{File.WriteAllText(notificationFile,json.Serialize(notified));}catch{}}
            if(inbox!=null&&!inbox.IsDisposed){if(threads.Length==0)inbox.SetNotificationStatus("Connected — waiting for your first message.");await inbox.RefreshThreads(threads);}
        }catch{if(inbox!=null&&!inbox.IsDisposed)inbox.SetNotificationStatus("Inbox disconnected. Retrying in a few seconds…");}
        finally{pollingInbox=false;}
    }
    bool StartupEnabled() { using(var k = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Run")) return k != null && k.GetValue("SushantActivity") != null; }
    void SetStartup(bool enabled) { using(var k = Registry.CurrentUser.CreateSubKey(@"Software\Microsoft\Windows\CurrentVersion\Run")) { if(enabled) k.SetValue("SushantActivity", "\"" + Application.ExecutablePath + "\""); else k.DeleteValue("SushantActivity", false); } }
    async Task Publish() {
        if(sending) return;
        string app = paused ? null : Native.App();
        string status = Rules.Status(paused, Native.Locked(), Native.IdleSeconds(), app);
        if(status != "working") app = null;
        string state = status + ":" + app;
        if(state == last && (DateTime.UtcNow-sent).TotalSeconds < 30) return;
        sending = true;
        try {
            var request = new HttpRequestMessage(HttpMethod.Post, endpoint);
            request.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", token);
            request.Content = new StringContent(json.Serialize(new { status = status, app = app }), Encoding.UTF8, "application/json");
            using(request) using(var response = await client.SendAsync(request)) { response.EnsureSuccessStatusCode(); }
            last = state; sent = DateTime.UtcNow;
            icon.Text = "Portfolio — " + status + (app == null ? "" : " · " + app);
        } catch { icon.Text = "Portfolio — disconnected (retrying)"; }
        finally { sending = false; }
    }
    protected override void Dispose(bool disposing) { if(disposing) { timer.Dispose(); icon.Dispose(); if(messageAlert!=null)messageAlert.Dispose();if(signalWait!=null)signalWait.Unregister(null);openSignal.Dispose();dispatcher.Dispose();if(inbox!=null)inbox.Dispose(); client.Dispose(); } base.Dispose(disposing); }
}
static class Program {
    [STAThread] static void Main(string[] args) {
        System.Net.ServicePointManager.SecurityProtocol = System.Net.SecurityProtocolType.Tls12;
        if(args.Length==2 && args[0]=="--notification-self-test") {try{DesktopNotifications.OnOpen(id=>{});string state;bool sent=DesktopNotifications.Show(null,"Sushant Inbox notification test","Your website inbox can send Windows notifications. No message content is shown here.",out state);File.WriteAllText(args[1],sent?"Sent: "+state:state);}catch(Exception error){File.WriteAllText(args[1],error.GetType().Name+": "+error.Message);}return;}
        if(args.Length==2 && args[0]=="--ui-preview") { Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);using(var preview=new ChatInbox(null))preview.RenderPreview(args[1]);return; }
        if(args.Length==3 && args[0]=="--chat-self-test") {
            if(!new Uri(args[1]).IsLoopback)Environment.Exit(3);
            try { using(var client=new HttpClient()){var chat=new ChatService(client,args[1],"test-admin");var thread=chat.Read(args[2]).GetAwaiter().GetResult();if(thread.messages==null||thread.messages.Length==0)Environment.Exit(4);thread=chat.Reply(args[2],"Native inbox transport test",Guid.NewGuid().ToString()).GetAwaiter().GetResult();if(thread.messages[thread.messages.Length-1].role!="sushant")Environment.Exit(5);chat.MarkRead(args[2],thread.lastVisitorSeq).GetAwaiter().GetResult();} } catch { Environment.Exit(2); }
            return;
        }
        if(args.Length > 0 && args[0] == "--self-test") {
            if(Rules.App("ChatGPT", @"C:\Program Files\WindowsApps\OpenAI.Codex_26.1201_x64__package\app\ChatGPT.exe") != "Codex" || Rules.App("ChatGPT", @"C:\Program Files\WindowsApps\OpenAI.ChatGPT_26_x64__package\app\ChatGPT.exe") != null || Rules.App("ChatGPT") != null) Environment.Exit(1);
            if(Rules.App("Codex") != "Codex" || Rules.App("claude") != "Claude" || Rules.App("Antigravity") != "Antigravity" || Rules.App("chrome") != null || Rules.Status(false,false,300,"Claude") != "afk" || Rules.Status(false,true,0,"Codex") != "away" || Rules.Status(true,false,0,"Codex") != "offline" || Rules.Status(false,false,0,"Codex") != "working" || Rules.Status(false,false,0,null) != "online") Environment.Exit(1);
            return;
        }
        bool created;
        using(var mutex = new Mutex(true,"Local\\SushantPortfolioActivity",out created)) {
            if(!created){if(Array.IndexOf(args,"--background")<0)try{using(var signal=EventWaitHandle.OpenExisting("Local\\SushantInboxOpen"))signal.Set();}catch{}return;}
            Application.EnableVisualStyles(); Application.SetCompatibleTextRenderingDefault(false);
            try { using(var tracker = new Tracker()){if(Array.IndexOf(args,"--background")<0)tracker.OpenOnLaunch();Application.Run(tracker);} }
            catch { MessageBox.Show("Activity tracker could not start. Run the install script to configure it for your Windows account.", "Portfolio activity"); }
        }
    }
}
