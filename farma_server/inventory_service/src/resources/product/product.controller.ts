// product.controller.ts
import { Request, Response } from "express";
import { ProductService } from "./product.service";

export class ProductController {
  private service: ProductService;

  constructor() {
    this.service = new ProductService();
  }

  async create(req: Request, res: Response) {
    const product = await this.service.createProduct(req.body);
    res.json(product);
  }

  async findAll(req: Request, res: Response) {
    const products = await this.service.getProducts();
    res.json(products);
  }

  async findById(req: Request, res: Response) {
    const product = await this.service.getProductById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  }

  async update(req: Request, res: Response) {
    const product = await this.service.updateProduct(req.params.id, req.body);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  }

  async delete(req: Request, res: Response) {
    await this.service.deleteProduct(req.params.id);
    res.json({ message: "Product deleted (soft)" });
  }
}
