import { Component, OnInit } from '@angular/core';
import { ProductService, Product } from '../../services/product.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-product-list',
  imports: [FormsModule, CommonModule],
  standalone: true,
  templateUrl: './product-list.component.html'
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  loading = false;
  error = '';

  constructor(private ps: ProductService, private router: Router, private auth: AuthService) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.ps.getAll().subscribe({
      next: data => { this.products = data; this.loading = false; },
      error: e => { this.error = 'Failed to load'; this.loading = false; console.error(e); }
    });
  }

  edit(id?: number) {
    if (id) this.router.navigate(['/products', id, 'edit']);
  }

  create() {
    this.router.navigate(['/products/new']);
  }

  delete(id?: number) {
    if (!id) return;
    if (!confirm('Delete product?')) return;
    this.ps.delete(id).subscribe({
      next: () => this.load(),
      error: e => console.error(e)
    });
  }

  logout() {
  this.auth.logout();
  this.router.navigate(['/login']);
}

}
