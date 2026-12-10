using System;
using System.Collections.Generic;
using System.Drawing;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;

class ChatMessage { public string id {get;set;} public int seq {get;set;} public string role {get;set;} public string text {get;set;} public long createdAt {get;set;} }
class ChatThread {
    public string id {get;set;} public string name {get;set;} public string lastText {get;set;} public long updatedAt {get;set;} public int lastVisitorSeq {get;set;} public int lastReadSeq {get;set;} public ChatMessage[] messages {get;set;}
    public override string ToString() { return (lastVisitorSeq>lastReadSeq ? "● " : "") + name + " — " + (lastText ?? "").Replace("\n"," "); }
}
class InboxData { public ChatThread[] threads {get;set;} }
class ChatService {
    readonly HttpClient client; readonly string url,token; readonly JavaScriptSerializer json=new JavaScriptSerializer();
    public ChatService(HttpClient client,string endpoint,string token) { this.client=client;this.token=token;this.url=new Uri(new Uri(endpoint),"/api/chat-admin").AbsoluteUri; }
    async Task<T> Request<T>(string query,object body=null) {
        using(var request=new HttpRequestMessage(body==null?HttpMethod.Get:HttpMethod.Post,url+query)) {
            request.Headers.Authorization=new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer",token);
            if(body!=null)request.Content=new StringContent(json.Serialize(body),Encoding.UTF8,"application/json");
            using(var response=await client.SendAsync(request)) { response.EnsureSuccessStatusCode();return json.Deserialize<T>(await response.Content.ReadAsStringAsync()); }
        }
    }
    public async Task<ChatThread[]> Threads() { return (await Request<InboxData>("")).threads ?? new ChatThread[0]; }
    public Task<ChatThread> Read(string id) { return Request<ChatThread>("?id="+Uri.EscapeDataString(id)); }
    public Task<ChatThread> MarkRead(string id,int seq) { return Request<ChatThread>("",new{action="read",id=id,seq=seq}); }
    public Task<ChatThread> Reply(string id,string text,string clientId) { return Request<ChatThread>("",new{action="reply",id=id,text=text,clientId=clientId}); }
}
class ChatInbox : Form {
    readonly ChatService service;
    readonly ListBox threads=new ListBox();
    readonly RichTextBox transcript=new RichTextBox();
    readonly TextBox draft=new TextBox();
    readonly Label status=new Label();
    readonly Button send=new Button();
    bool binding,loading,sending;
    string displayed="",pendingId,pendingText,pendingThread;
    public ChatInbox(ChatService service) {
        this.service=service;Text="Sushant — Website inbox";Size=new Size(850,620);MinimumSize=new Size(650,440);StartPosition=FormStartPosition.CenterScreen;Font=new Font("Segoe UI",10);BackColor=Color.FromArgb(248,244,238);
        var layout=new TableLayoutPanel{Dock=DockStyle.Fill,ColumnCount=2,RowCount=3,Padding=new Padding(14)};
        layout.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute,230));layout.ColumnStyles.Add(new ColumnStyle(SizeType.Percent,100));
        layout.RowStyles.Add(new RowStyle(SizeType.Percent,100));layout.RowStyles.Add(new RowStyle(SizeType.Absolute,100));layout.RowStyles.Add(new RowStyle(SizeType.Absolute,28));Controls.Add(layout);
        threads.Dock=DockStyle.Fill;threads.BorderStyle=BorderStyle.FixedSingle;threads.HorizontalScrollbar=true;threads.IntegralHeight=false;threads.ItemHeight=26;threads.BackColor=Color.FromArgb(255,250,244);threads.AccessibleName="Website conversations";layout.Controls.Add(threads,0,0);layout.SetRowSpan(threads,3);
        transcript.Dock=DockStyle.Fill;transcript.ReadOnly=true;transcript.BorderStyle=BorderStyle.None;transcript.BackColor=BackColor;transcript.Font=Font;transcript.DetectUrls=false;transcript.AccessibleName="Conversation messages";layout.Controls.Add(transcript,1,0);
        var composer=new TableLayoutPanel{Dock=DockStyle.Fill,ColumnCount=2,RowCount=1,Padding=new Padding(7)};composer.ColumnStyles.Add(new ColumnStyle(SizeType.Percent,100));composer.ColumnStyles.Add(new ColumnStyle(SizeType.Absolute,85));layout.Controls.Add(composer,1,1);
        draft.Multiline=true;draft.Dock=DockStyle.Fill;draft.MaxLength=2000;draft.ScrollBars=ScrollBars.Vertical;draft.AccessibleName="Reply to visitor";composer.Controls.Add(draft,0,0);
        send.Text="Send";send.Dock=DockStyle.Fill;send.BackColor=Color.FromArgb(232,80,14);send.ForeColor=Color.White;send.FlatStyle=FlatStyle.Flat;composer.Controls.Add(send,1,0);
        status.Dock=DockStyle.Fill;status.Padding=new Padding(8,4,0,0);status.Font=new Font("Segoe UI",8);status.Text="Replies are sent as you. Ctrl+Enter to send.";layout.Controls.Add(status,1,2);
        threads.SelectedIndexChanged+=async(s,e)=>{if(!binding){displayed="";draft.Clear();await LoadSelected();}};
        send.Click+=async(s,e)=>await SendReply();draft.KeyDown+=async(s,e)=>{if(e.Control&&e.KeyCode==Keys.Enter){e.SuppressKeyPress=true;await SendReply();}};
        Activated+=async(s,e)=>await LoadSelected();
        FormClosing+=(s,e)=>{if(e.CloseReason==CloseReason.UserClosing){e.Cancel=true;Hide();}};
        transcript.Text="Messages sent from your website will appear here.\n\nSelect a conversation to reply. Chats expire after seven days without a new message.";
    }
    public async Task RefreshThreads(ChatThread[] data) {
        if(IsDisposed)return;string selected=(threads.SelectedItem as ChatThread)==null?null:((ChatThread)threads.SelectedItem).id;
        binding=true;threads.BeginUpdate();threads.Items.Clear();int index=-1;for(int i=0;i<data.Length;i++){threads.Items.Add(data[i]);if(data[i].id==selected)index=i;}threads.SelectedIndex=index>=0?index:(data.Length>0?0:-1);threads.EndUpdate();binding=false;
        if(Visible)await LoadSelected();
    }
    public void SelectThread(string id) { for(int i=0;i<threads.Items.Count;i++)if(((ChatThread)threads.Items[i]).id==id){threads.SelectedIndex=i;break;} }
    async Task LoadSelected() {
        var selected=threads.SelectedItem as ChatThread;if(selected==null||loading||!Visible)return;loading=true;
        try{
            var thread=await service.Read(selected.id);if(IsDisposed||(threads.SelectedItem as ChatThread)==null||((ChatThread)threads.SelectedItem).id!=thread.id)return;
            var messages=thread.messages??new ChatMessage[0];string fingerprint=thread.id+":"+messages.Length;
            if(displayed!=fingerprint){transcript.Clear();foreach(var message in messages){transcript.SelectionColor=message.role=="sushant"?Color.FromArgb(196,65,12):Color.FromArgb(112,93,77);transcript.AppendText((message.role=="sushant"?"You":thread.name)+" · "+new DateTime(1970,1,1,0,0,0,DateTimeKind.Utc).AddMilliseconds(message.createdAt).ToLocalTime().ToString("g")+"\n");transcript.SelectionColor=Color.FromArgb(36,25,16);transcript.AppendText(message.text+"\n\n");}transcript.SelectionStart=transcript.TextLength;transcript.ScrollToCaret();displayed=fingerprint;}
            if(ContainsFocus&&thread.lastVisitorSeq>thread.lastReadSeq)await service.MarkRead(thread.id,thread.lastVisitorSeq);
            if(!sending)status.Text="Connected · Ctrl+Enter to send. Messages expire after 7 days.";
        }catch{status.Text="Could not load messages. Retrying…";}finally{loading=false;}
    }
    async Task SendReply() {
        var selected=threads.SelectedItem as ChatThread;string content=draft.Text.Trim();if(selected==null||content.Length==0||sending)return;
        if(pendingText!=content||pendingThread!=selected.id){pendingId=Guid.NewGuid().ToString();pendingText=content;pendingThread=selected.id;}
        sending=true;send.Enabled=false;draft.ReadOnly=true;threads.Enabled=false;status.Text="Sending…";
        try{await service.Reply(selected.id,content,pendingId);draft.Clear();pendingId=null;pendingText=null;displayed="";status.Text="Sent.";await LoadSelected();}
        catch{status.Text="Delivery not confirmed. Retry safely; your draft is kept.";}
        finally{sending=false;send.Enabled=true;draft.ReadOnly=false;threads.Enabled=true;draft.Focus();}
    }
}
