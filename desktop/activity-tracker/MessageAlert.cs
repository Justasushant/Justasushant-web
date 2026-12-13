using System;
using System.Drawing;
using System.IO;
using System.Runtime.InteropServices;
using System.Windows.Forms;

// A non-activating desktop snack. It never takes focus away from the app being used.
class MessageAlert : Form {
    readonly Timer lifetime=new Timer();
    protected override bool ShowWithoutActivation { get { return true; } }
    protected override CreateParams CreateParams { get { var p=base.CreateParams;p.ExStyle|=0x08000000|0x00000080;return p; } }
    public MessageAlert(string title,string body,Action open){
        Text="Sushant message notification";AccessibleName=Text;FormBorderStyle=FormBorderStyle.None;ShowInTaskbar=false;TopMost=true;StartPosition=FormStartPosition.Manual;Size=new Size(360,116);BackColor=InboxStyle.White;Padding=new Padding(15);Font=InboxStyle.Font(9);ForeColor=InboxStyle.Ink;
        var screen=Screen.FromPoint(Cursor.Position).WorkingArea;Location=new Point(screen.Right-Width-18,screen.Bottom-Height-18);
        var portrait=new PictureBox{Location=new Point(17,24),Size=new Size(46,46),SizeMode=PictureBoxSizeMode.Zoom};string image=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"assets","avatar.png");if(File.Exists(image))using(var source=Image.FromFile(image))portrait.Image=new Bitmap(source);Controls.Add(portrait);
        var heading=InboxStyle.Label(title,11,InboxStyle.Ink,true);heading.SetBounds(77,15,244,24);Controls.Add(heading);
        var detail=InboxStyle.Label(body,9,InboxStyle.Muted);detail.SetBounds(78,41,250,30);Controls.Add(detail);
        var reply=new Button{Text="Open inbox ↗",FlatStyle=FlatStyle.Flat,ForeColor=InboxStyle.Orange,BackColor=InboxStyle.White,Font=InboxStyle.Font(9,true),Location=new Point(73,77),Size=new Size(143,27)};reply.FlatAppearance.BorderSize=0;Controls.Add(reply);
        var close=new Button{Text="×",FlatStyle=FlatStyle.Flat,ForeColor=InboxStyle.Muted,BackColor=InboxStyle.White,Location=new Point(328,7),Size=new Size(24,24)};close.FlatAppearance.BorderSize=0;Controls.Add(close);
        close.Click+=(s,e)=>Close();reply.Click+=(s,e)=>{Close();open();};heading.Click+=(s,e)=>{Close();open();};portrait.Click+=(s,e)=>{Close();open();};
        lifetime.Interval=10000;lifetime.Tick+=(s,e)=>Close();Shown+=(s,e)=>lifetime.Start();
        Paint+=(s,e)=>{using(var pen=new Pen(InboxStyle.Line))e.Graphics.DrawRectangle(pen,0,0,Width-1,Height-1);using(var brush=new SolidBrush(InboxStyle.Orange))e.Graphics.FillRectangle(brush,0,0,4,Height);};
    }
    protected override void Dispose(bool disposing){if(disposing){lifetime.Dispose();foreach(Control control in Controls){var picture=control as PictureBox;if(picture!=null&&picture.Image!=null)picture.Image.Dispose();}}base.Dispose(disposing);}
}
static class MessageSound {
    [DllImport("winmm.dll",CharSet=CharSet.Unicode,SetLastError=true)]static extern bool PlaySound(string file,IntPtr module,uint flags);
    [DllImport("shell32.dll")]static extern int SHQueryUserNotificationState(out int state);
    public static bool CanInterrupt(){int state;return SHQueryUserNotificationState(out state)==0&&state==5&&!Native.Locked();}
    public static bool Play(){string file=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"assets","message.wav");return File.Exists(file)&&PlaySound(file,IntPtr.Zero,0x00020000|0x0001|0x0002);}
}
