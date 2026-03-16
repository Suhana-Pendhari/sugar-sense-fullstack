export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatTime = (date) => {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatDateTime = (date) => {
  return `${formatDate(date)} at ${formatTime(date)}`;
};

export const truncateText = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  return text.substr(0, maxLength) + '...';
};

export const calculateNetCarbs = (totalCarbs, fiber) => {
  return totalCarbs - (fiber || 0);
};

export const calculateGlycemicLoad = (gi, carbs) => {
  return (gi * carbs) / 100;
};

export const getGlycemicIndexCategory = (gi) => {
  if (gi <= 55) return 'low';
  if (gi <= 69) return 'medium';
  return 'high';
};

export const getGlycemicLoadCategory = (gl) => {
  if (gl <= 10) return 'low';
  if (gl <= 19) return 'medium';
  return 'high';
};

export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePassword = (password) => {
  return password.length >= 6;
};

export const validateBarcode = (barcode) => {
  return /^\d+$/.test(barcode);
};

export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export const groupBy = (array, key) => {
  return array.reduce((result, item) => {
    const groupKey = item[key];
    if (!result[groupKey]) {
      result[groupKey] = [];
    }
    result[groupKey].push(item);
    return result;
  }, {});
};

export const sortByDate = (array, dateKey = 'createdAt', descending = true) => {
  return array.sort((a, b) => {
    const dateA = new Date(a[dateKey]);
    const dateB = new Date(b[dateKey]);
    return descending ? dateB - dateA : dateA - dateB;
  });
};
