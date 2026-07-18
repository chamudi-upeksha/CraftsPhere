import React from "react";

const OrderStatusBadge = ({ status }) => {
  let badgeStyles = "";

  switch (status) {
    case "pending":
      badgeStyles =
        "bg-accent bg-opacity-25 text-[#7D561A] border-accent border-opacity-45";
      break;
    case "confirmed":
      badgeStyles =
        "bg-secondary bg-opacity-20 text-[#6B4226] border-secondary border-opacity-40";
      break;
    case "delivered":
      badgeStyles =
        "bg-success bg-opacity-20 text-success border-success border-opacity-40";
      break;
    case "cancelled":
      badgeStyles =
        "bg-error bg-opacity-20 text-error border-error border-opacity-40";
      break;
    default:
      badgeStyles = "bg-surface text-secondary border-surface";
      break;
  }

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${badgeStyles}`}
    >
      {status}
    </span>
  );
};

export default OrderStatusBadge;
