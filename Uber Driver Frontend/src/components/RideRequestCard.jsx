import React from "react";

const RideRequestCard = ({ ride, onAccept, onReject }) => {
  if (!ride) return null;

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "380px",
        boxSizing: "border-box",
        background: "#fff",
        borderRadius: "16px",
        padding: "20px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
        border: "1px solid #eee",
        margin: "0 auto",
      }}
    >
      <h2
        style={{
          marginBottom: "16px",
          fontSize: "22px",
        }}
      >
        🚖 New Ride Request
      </h2>

      {/* Fare */}
      <div
        style={{
          background: "#f5f5f5",
          padding: "12px",
          borderRadius: "10px",
          marginBottom: "16px",
        }}
      >
        <p
          style={{
            margin: 0,
            color: "#666",
          }}
        >
          Estimated Fare
        </p>

        <h3
          style={{
            margin: "5px 0 0",
          }}
        >
          ₹{ride.fare?.totalFare ?? ride.fare}
        </h3>
      </div>

      {/* Pickup */}
      <div style={{ marginBottom: "15px" }}>
        <p
          style={{
            margin: 0,
            color: "#888",
            fontSize: "14px",
          }}
        >
          Pickup
        </p>

        <h4
          style={{
            marginTop: "5px",
          }}
        >
          📍 {ride.pickup?.address}
        </h4>
      </div>

      {/* Destination */}
      <div style={{ marginBottom: "20px" }}>
        <p
          style={{
            margin: 0,
            color: "#888",
            fontSize: "14px",
          }}
        >
          Destination
        </p>

        <h4
          style={{
            marginTop: "5px",
          }}
        >
          🏁 {ride.destination?.address}
        </h4>
      </div>

      {/* Ride ID */}
      <div
        style={{
          fontSize: "12px",
          color: "#999",
          marginBottom: "20px",
        }}
      >
        Ride ID: {ride._id}
      </div>

      {/* Buttons */}
      <div
        style={{
          display: "flex",
          gap: "10px",
        }}
      >
        <button
          onClick={() =>
            onAccept(ride._id)
          }
          style={{
            flex: 1,
            background: "green",
            color: "#fff",
            border: "none",
            padding: "12px",
            borderRadius: "10px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Accept
        </button>

        <button
          onClick={() =>
            onReject(ride._id)
          }
          style={{
            flex: 1,
            background: "#e53935",
            color: "#fff",
            border: "none",
            padding: "12px",
            borderRadius: "10px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Reject
        </button>
      </div>
    </div>
  );
};

export default RideRequestCard;