import React from 'react';
import { AlertCircle } from 'lucide-react';

const ErrorMessage = ({ message }) => {
  if (!message) return null;

  return (
    <div className="bg-error bg-opacity-10 border border-error border-opacity-30 rounded-xl p-4 flex items-start space-x-3 text-error max-w-lg mx-auto my-4">
      <div className="mt-0.5 flex-shrink-0">
        <AlertCircle size={18} />
      </div>
      <div>
        <h4 className="font-bold text-sm">Error Encountered</h4>
        <p className="text-xs mt-0.5 leading-relaxed">{message}</p>
      </div>
    </div>
  );
};

export default ErrorMessage;
