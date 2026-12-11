using System;
using System.IO;
using Microsoft.Toolkit.Uwp.Notifications;

static class DesktopNotifications {
    public static string State(){try{return ToastNotificationManagerCompat.CreateToastNotifier().Setting.ToString();}catch(Exception e){return "Unavailable: "+e.GetType().Name;}}
    public static bool Show(string thread,string title,string body,out string status){
        try{
            status=State();if(status!="Enabled")return false;
            var builder=new ToastContentBuilder().AddArgument("thread",thread??"").AddText(title).AddText(body);
            var avatar=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"assets","avatar.png");
            if(File.Exists(avatar))builder.AddAppLogoOverride(new Uri(avatar),ToastGenericAppLogoCrop.Circle);
            builder.Show();return true;
        }catch(Exception e){status="Notification error: "+e.GetType().Name;return false;}
    }
    public static void OnOpen(Action<string> open){ToastNotificationManagerCompat.OnActivated+=args=>{var data=ToastArguments.Parse(args.Argument);string thread;open(data.TryGetValue("thread",out thread)?thread:null);};}
}
