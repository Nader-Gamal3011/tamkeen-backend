export const sendSuccess = (res, data = null, message = 'Success', statusCode = 200, pagination = null) => {
  const response = { success: true, message, data };
  if (pagination) response.pagination = pagination;
  return res.status(statusCode).json(response);
};

export const sendError = (res, message = 'Server Error', statusCode = 500) => {
  return res.status(statusCode).json({ success: false, message, data: null });
};
