export default function Safari({
  src = "",
  url = "sushant.coneiz.com",
  frame = "#343333",
  alt = "Website preview",
}) {
  return (
    <div style={{width:"100%",height:"100%",containerType:"size",display:"grid",placeItems:"center"}}>
    <div
      style={{
        width: "min(90cqw, 125cqh)",
        maxWidth: "90%",
        aspectRatio: "1.48",
        borderRadius: "12px",
        background: frame,
        boxShadow: "0 0 0 1px #ffffff60,0 14px 35px #0005",
        padding: 0,
        overflow: "hidden",
        position: "relative",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          height: "10%",
          minHeight: 22,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
        }}
      >
        <span
          style={{
            position: "absolute",
            left: "4%",
            fontSize: 8,
            color: "#ff6659",
            textShadow: "11px 0 #ffbd44,22px 0 #36c94b",
          }}
        >
          ●
        </span>
        <span
          style={{
            background: "#ffffff18",
            fontSize: 10,
            width: "55%",
            textAlign: "center",
            borderRadius: 5,
            overflow: "hidden",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
          }}
        >
          {url}
        </span>
      </div>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
          borderRadius: "0",
          background: "linear-gradient(145deg,#fff1d4,#ff5717 50%,#341038)",
        }}
      >
        {src && (
          <img
            src={src}
            alt={alt}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "top",
            }}
          />
        )}
      </div>
    </div></div>
  );
}
