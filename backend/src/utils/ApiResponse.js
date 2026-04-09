export class ApiResponse {
  static success(res, data = null, message = 'OK', status = 200) {
    return res.status(status).json({
      success: true,
      message,
      data,
    });
  }

  static error(res, message = 'Error interno', status = 500) {
    return res.status(status).json({
      success: false,
      message,
    });
  }
}