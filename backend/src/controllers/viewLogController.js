import * as ViewLogService from '../services/ViewLogService.js';
import { ApiResponse }     from '../utils/ApiResponse.js';

export const getProductViews = async (req, res, next) => {
  try {
    const data = await ViewLogService.getProductViews(req.params.id, req.query);
    return ApiResponse.success(res, data);
  } catch (error) {
    next(error);
  }
};

export const getProductViewCount = async (req, res, next) => {
  try {
    const data = await ViewLogService.getProductViewCount(req.params.id);
    return ApiResponse.success(res, data);
  } catch (error) {
    next(error);
  }
};

export const getProductDailyStats = async (req, res, next) => {
  try {
    const data = await ViewLogService.getProductDailyStats(req.params.id, req.query);
    return ApiResponse.success(res, data);
  } catch (error) {
    next(error);
  }
};

export const getMostViewedProducts = async (req, res, next) => {
  try {
    const data = await ViewLogService.getMostViewedProducts(req.query);
    return ApiResponse.success(res, data);
  } catch (error) {
    next(error);
  }
};

export const purgeOldLogs = async (req, res, next) => {
  try {
    const data = await ViewLogService.purgeOldLogs(req.query);
    return ApiResponse.success(res, data, `${data.deletedCount} logs eliminados`);
  } catch (error) {
    next(error);
  }
};