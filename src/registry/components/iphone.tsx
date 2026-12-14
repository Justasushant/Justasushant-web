export default function Iphone({
  src = "",
  frame = "#343333",
  alt = "Website preview",
}) {
  return (
    <div
      style={{
        height: "85%",
        maxWidth: "90%",
        aspectRatio: "0.47",
        borderRadius: "16% / 7.5%",
        background: frame,
        boxShadow: "0 0 0 1px #ffffff60,0 14px 35px #0005",
        padding: 5,
        overflow: "hidden",
        position: "relative",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <span
        style={{
          position: "absolute",
          top: "4%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "30%",
          height: "2.4%",
          borderRadius: 50,
          background: "black",
        }}
      />
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
          borderRadius: "14% / 6.5%",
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
    </div>
  );
}
