import * as ProductService from '../services/ProductService.js';
import { ApiResponse }     from '../utils/ApiResponse.js';

export const getProducts = async (req, res, next) => {
  try {
    const data = await ProductService.listProducts(req.query);
    return ApiResponse.success(res, data);
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (req, res, next) => {
  try {
    const data = await ProductService.getCategories();
    return ApiResponse.success(res, data);
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const requestMeta = {
      ip:        req.ip,
      userAgent: req.headers['user-agent'],
    };
    const data = await ProductService.getProductById(req.params.id, requestMeta);
    return ApiResponse.success(res, data);
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const data = await ProductService.createProduct(req.body);
    return ApiResponse.success(res, data, 'Producto creado', 201);
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const data = await ProductService.updateProduct(req.params.id, req.body);
    return ApiResponse.success(res, data, 'Producto actualizado');
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    await ProductService.deleteProduct(req.params.id);
    return ApiResponse.success(res, null, 'Producto eliminado');
  } catch (error) {
    next(error);
  }
};