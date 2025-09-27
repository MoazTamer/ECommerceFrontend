import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

export interface Product {
  id?: number;
  category: string;
  productCode: string;
  name: string;
  imagePath?: string;
  price: number;
  minimumQuantity?: number;
  discountRate?: number;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private api = `${environment.apiUrl}/Product`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Product[]> {
    return this.http.get<Product[]>(this.api);
  }

  getById(id: number) {
    return this.http.get<Product>(`${this.api}/${id}`);
  }

  create(product: Product, imageFile?: File) {
    const fd = new FormData();
    fd.append('Category', product.category);
    fd.append('ProductCode', product.productCode);
    fd.append('Name', product.name);
    fd.append('Price', product.price.toString());
    if (product.minimumQuantity !== undefined) fd.append('MinimumQuantity', product.minimumQuantity.toString());
    if (product.discountRate !== undefined) fd.append('DiscountRate', product.discountRate.toString());
    if (imageFile) fd.append('Image', imageFile, imageFile.name);
    return this.http.post(this.api, fd);
  }

  update(id: number, product: Product, imageFile?: File) {
    const fd = new FormData();
    fd.append('Category', product.category);
    fd.append('ProductCode', product.productCode);
    fd.append('Name', product.name);
    fd.append('Price', product.price.toString());
    if (product.minimumQuantity !== undefined) fd.append('MinimumQuantity', product.minimumQuantity.toString());
    if (product.discountRate !== undefined) fd.append('DiscountRate', product.discountRate.toString());
    if (imageFile) fd.append('Image', imageFile, imageFile.name);
    return this.http.put(`${this.api}/${id}`, fd);
  }

  delete(id: number) {
    return this.http.delete(`${this.api}/${id}`);
  }
}
