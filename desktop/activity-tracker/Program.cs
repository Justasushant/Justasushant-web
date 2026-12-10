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
    public Tracker() {
        var config = json.Deserialize<Config>(File.ReadAllText(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "config.json")));
        var uri = new Uri(config.endpoint);
        if (uri.Scheme != "https" && !uri.IsLoopback) throw new Exception("HTTPS endpoint required.");
        endpoint = config.endpoint;
        token = Encoding.UTF8.GetString(ProtectedData.Unprotect(Convert.FromBase64String(config.protectedToken), null, DataProtectionScope.CurrentUser));
        var menu = new ContextMenuStrip();
        var pause = new ToolStripMenuItem("Pause sharing / appear offline") { CheckOnClick = true };
        pause.CheckedChanged += async (s,e) => { paused = pause.Checked; last = ""; await Publish(); };
        menu.Items.Add(pause);
        var startup = new ToolStripMenuItem("Start with Windows") { CheckOnClick = true, Checked = StartupEnabled() };
        startup.CheckedChanged += (s,e) => SetStartup(startup.Checked);
        menu.Items.Add(startup);
        menu.Items.Add("Open portfolio", null, (s,e) => Process.Start("https://sushant.coneiz.com/#top"));
        menu.Items.Add("Quit", null, async (s,e) => { exiting = true; paused = true; timer.Stop(); last = ""; for(int i=0; sending && i<20; i++) await Task.Delay(100); await Publish(); icon.Visible = false; ExitThread(); });
        icon = new NotifyIcon { Icon = SystemIcons.Application, Text = "Portfolio activity — connecting", ContextMenuStrip = menu, Visible = true };
        timer.Interval = 5000;
        timer.Tick += async (s,e) => { if (!exiting) await Publish(); };
        timer.Start();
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
    protected override void Dispose(bool disposing) { if(disposing) { timer.Dispose(); icon.Dispose(); client.Dispose(); } base.Dispose(disposing); }
}
static class Program {
    [STAThread] static void Main(string[] args) {
        System.Net.ServicePointManager.SecurityProtocol = System.Net.SecurityProtocolType.Tls12;
        if(args.Length > 0 && args[0] == "--self-test") {
            if(Rules.App("ChatGPT", @"C:\Program Files\WindowsApps\OpenAI.Codex_26.1201_x64__package\app\ChatGPT.exe") != "Codex" || Rules.App("ChatGPT", @"C:\Program Files\WindowsApps\OpenAI.ChatGPT_26_x64__package\app\ChatGPT.exe") != null || Rules.App("ChatGPT") != null) Environment.Exit(1);
            if(Rules.App("Codex") != "Codex" || Rules.App("claude") != "Claude" || Rules.App("Antigravity") != "Antigravity" || Rules.App("chrome") != null || Rules.Status(false,false,300,"Claude") != "afk" || Rules.Status(false,true,0,"Codex") != "away" || Rules.Status(true,false,0,"Codex") != "offline" || Rules.Status(false,false,0,"Codex") != "working" || Rules.Status(false,false,0,null) != "online") Environment.Exit(1);
            return;
        }
        bool created;
        using(var mutex = new Mutex(true,"Local\\SushantPortfolioActivity",out created)) {
            if(!created) return;
            Application.EnableVisualStyles(); Application.SetCompatibleTextRenderingDefault(false);
            try { using(var tracker = new Tracker()) Application.Run(tracker); }
            catch { MessageBox.Show("Activity tracker could not start. Run the install script to configure it for your Windows account.", "Portfolio activity"); }
        }
    }
}
