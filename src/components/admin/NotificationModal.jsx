import React from 'react';

const NotificationModal = ({ 
  isOpen, 
  type = 'info', 
  title, 
  message, 
  onConfirm, 
  onCancel, 
  confirmText = 'Confirm', 
  cancelText = 'Cancel',
  showCancel = true 
}) => {
  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'confirmation':
        return '❓';
      default:
        return 'ℹ️';
    }
  };

  const getColorClasses = () => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          icon: 'text-green-600',
          title: 'text-green-900',
          message: 'text-green-700',
          confirmBtn: 'bg-green-600 hover:bg-green-700',
          cancelBtn: 'bg-gray-100 hover:bg-gray-200 text-gray-700'
        };
      case 'error':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          icon: 'text-red-600',
          title: 'text-red-900',
          message: 'text-red-700',
          confirmBtn: 'bg-red-600 hover:bg-red-700',
          cancelBtn: 'bg-gray-100 hover:bg-gray-200 text-gray-700'
        };
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          icon: 'text-yellow-600',
          title: 'text-yellow-900',
          message: 'text-yellow-700',
          confirmBtn: 'bg-yellow-600 hover:bg-yellow-700',
          cancelBtn: 'bg-gray-100 hover:bg-gray-200 text-gray-700'
        };
      case 'confirmation':
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          icon: 'text-blue-600',
          title: 'text-blue-900',
          message: 'text-blue-700',
          confirmBtn: 'bg-blue-600 hover:bg-blue-700',
          cancelBtn: 'bg-gray-100 hover:bg-gray-200 text-gray-700'
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          icon: 'text-gray-600',
          title: 'text-gray-900',
          message: 'text-gray-700',
          confirmBtn: 'bg-gray-600 hover:bg-gray-700',
          cancelBtn: 'bg-gray-100 hover:bg-gray-200 text-gray-700'
        };
    }
  };

  const colors = getColorClasses();

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className={`mx-auto flex items-center justify-center h-12 w-12 rounded-full ${colors.bg}`}>
            <span className={`text-2xl ${colors.icon}`}>{getIcon()}</span>
          </div>
          <div className="mt-4 text-center">
            <h3 className={`text-lg font-medium ${colors.title}`}>{title}</h3>
            <div className="mt-2 px-7 py-3">
              <p className={`text-sm ${colors.message}`}>{message}</p>
            </div>
            <div className="flex justify-center space-x-3 mt-4">
              {showCancel && (
                <button
                  onClick={onCancel}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${colors.cancelBtn}`}
                >
                  {cancelText}
                </button>
              )}
              <button
                onClick={onConfirm}
                className={`px-4 py-2 text-sm font-medium text-white rounded-md transition-colors duration-200 ${colors.confirmBtn}`}
              >
                {confirmText}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationModal;
