import { Component, OnInit } from '@angular/core';
import { ProductService, Product } from '../../services/product.service';
import { ActivatedRoute, Router } from '@angular/router';
import { switchMap } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-product-form',
  templateUrl: './product-form.component.html',
  standalone: true,
  imports: [FormsModule, CommonModule],
})

export class ProductFormComponent implements OnInit {
  product: Product = { category: '', productCode: '', name: '', price: 0 };
  imageFile?: File;
  isEdit = false;
  loading = false;

  constructor(
    private ps: ProductService,
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isEdit = true;
      this.ps.getById(+id).subscribe(p => this.product = p);
    }
  }

  onFileChange(ev: any) {
    if (ev.target.files && ev.target.files.length) {
      this.imageFile = ev.target.files[0];
    }
  }

  submit() {
    this.loading = true;
    if (this.isEdit && this.product.id) {
      this.ps.update(this.product.id, this.product, this.imageFile).subscribe({
        next: () => this.router.navigate(['/products']),
        error: e => { console.error(e); this.loading = false; }
      });
    } else {
      this.ps.create(this.product, this.imageFile).subscribe({
        next: () => this.router.navigate(['/products']),
        error: e => { console.error(e); this.loading = false; }
      });
    }
  }

  logout() {
  this.auth.logout();
  this.router.navigate(['/login']);
}

}
