/**
 * @file ErrorMessage.jsx
 * @description Reusable component for displaying error messages consistently.
 */

import React from "react";
import { AlertCircle } from "lucide-react";

/**
 * ErrorMessage Component
 *
 * Renders a stylized box with an error icon and a provided error message.
 * Returns null if no message is provided.
 *
 * @param {Object} props - The component properties.
 * @param {string} props.message - The error text to be displayed.
 * @returns {JSX.Element|null} The rendered ErrorMessage component or null.
 */
const ErrorMessage = ({ message }) => {
  // Do not render anything if there is no message
  if (!message) return null;

  return (
    <div className="bg-error bg-opacity-10 border border-error border-opacity-30 rounded-xl p-4 flex items-start space-x-3 text-error max-w-lg mx-auto my-4">
      {/* Icon container */}
      <div className="mt-0.5 flex-shrink-0">
        <AlertCircle size={18} />
      </div>

      {/* Message container */}
      <div>
        <h4 className="font-bold text-sm">Error Encountered</h4>
        <p className="text-xs mt-0.5 leading-relaxed">{message}</p>
      </div>
    </div>
  );
};

export default ErrorMessage;
