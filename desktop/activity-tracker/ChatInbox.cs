using System;
using System.Collections.Generic;
using System.Drawing;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;

class ChatMessage { public string id {get;set;} public int seq {get;set;} public string role {get;set;} public string text {get;set;} public long createdAt {get;set;} public override string ToString(){return (role=="sushant"?"You":"Visitor")+": "+text;} }
class ChatThread {
    public string id {get;set;} public string name {get;set;} public string lastText {get;set;} public long updatedAt {get;set;} public int lastVisitorSeq {get;set;} public int lastReadSeq {get;set;} public ChatMessage[] messages {get;set;}
    public override string ToString() { return (lastVisitorSeq>lastReadSeq ? "● " : "") + name + " — " + (lastText ?? "").Replace("\n"," "); }
}
class InboxData { public ChatThread[] threads {get;set;} public string version{get;set;} public bool unchanged{get;set;} }
class ChatService {
    readonly HttpClient client; readonly string url,token; readonly JavaScriptSerializer json=new JavaScriptSerializer();
    string version;ChatThread[] cached=new ChatThread[0];DateTime fullFetch=DateTime.MinValue;
    public ChatService(HttpClient client,string endpoint,string token) { this.client=client;this.token=token;this.url=new Uri(new Uri(endpoint),"/api/chat-admin").AbsoluteUri; }
    async Task<T> Request<T>(string query,object body=null) {
        using(var request=new HttpRequestMessage(body==null?HttpMethod.Get:HttpMethod.Post,url+query)) {
            request.Headers.Authorization=new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer",token);
            if(body!=null)request.Content=new StringContent(json.Serialize(body),Encoding.UTF8,"application/json");
            using(var response=await client.SendAsync(request)) { response.EnsureSuccessStatusCode();return json.Deserialize<T>(await response.Content.ReadAsStringAsync()); }
        }
    }
    public async Task<ChatThread[]> Threads() {var data=await Request<InboxData>(version!=null&&(DateTime.UtcNow-fullFetch).TotalSeconds<60?"?since="+Uri.EscapeDataString(version):"");if(!data.unchanged){cached=data.threads??new ChatThread[0];fullFetch=DateTime.UtcNow;}version=data.version;return cached;}
    public Task<ChatThread> Read(string id) { return Request<ChatThread>("?id="+Uri.EscapeDataString(id)); }
    public Task<ChatThread> MarkRead(string id,int seq) { return Request<ChatThread>("",new{action="read",id=id,seq=seq}); }
    public Task<ChatThread> Reply(string id,string text,string clientId) { return Request<ChatThread>("",new{action="reply",id=id,text=text,clientId=clientId}); }
}
