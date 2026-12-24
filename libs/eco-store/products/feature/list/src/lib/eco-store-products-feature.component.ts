import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { SortConfig } from '@plastik/core/entities';
import { ecoStoreCartStore } from '@plastik/eco-store/cart/data-access';
import { EcoStoreProductWithCategoryName, ProductCategory } from '@plastik/eco-store/entities';
import { EcoStoreHeroHeaderComponent } from '@plastik/eco-store/hero-header';
import { EcoStoreProductCardComponent } from '@plastik/eco-store/product-card';
import { ecoStoreProductCategoriesStore } from '@plastik/eco-store/product-categories/data-access';
import {
  ecoStoreProductsStore,
  ProductsPocketBaseFilter,
} from '@plastik/eco-store/products/data-access';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { PaginationComponent } from '@plastik/pagination/ui';
import { PocketbasePaginationNavigationDirective } from '@plastik/pagination/util';
import { activityStore } from '@plastik/shared/activity/data-access';
import { ViewTransitionService } from '@plastik/shared/util/view-transition';
import { SortSelectorComponent } from '@plastik/sort-selector';
import { distinctUntilChanged, map } from 'rxjs';

@Component({
  selector: 'eco-store-products-feature',
  imports: [
    TranslatePipe,
    EcoStoreProductCardComponent,
    PaginationComponent,
    PocketbasePaginationNavigationDirective,
    SortSelectorComponent,
    EcoStoreHeroHeaderComponent,
  ],
  templateUrl: './eco-store-products-feature.component.html',
  styleUrl: './eco-store-products-feature.component.scss',
  host: {
    role: 'region',
    '[attr.aria-busy]': 'productsStore.isLoading()',
    '[attr.inert]': 'productsStore.isLoading() ?"" : null',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class EcoStoreProductsFeatureComponent {
  protected readonly productsStore = inject(ecoStoreProductsStore);
  protected readonly activityStore = inject(activityStore);
  protected readonly cartStore = inject(ecoStoreCartStore);
  protected readonly tenantStore = inject(ecoStoreTenantStore);
  protected readonly viewTransitionService = inject(ViewTransitionService);
  readonly #route = inject(ActivatedRoute);
  readonly #router = inject(Router);
  readonly #categoriesStore = inject(ecoStoreProductCategoriesStore);

  /** Computes the array length for skeleton loaders based on the current active category total or default pagination size. */
  protected readonly skeletonItems = linkedSignal({
    source: () => ({
      isLoading: this.productsStore.isLoading(),
      perPage: this.productsStore.getPagination().perPage,
      page: this.productsStore.getPagination().page,
      category: (this.productsStore.filter() as ProductsPocketBaseFilter).category,
      entities: this.#categoriesStore.entities(),
      totalProducts: this.#categoriesStore.totalProducts(),
    }),
    computation: source => {
      if (source.isLoading) {
        const selectedCategoryCount = source.category
          ? source.entities.find(entity => entity.category === source.category)?.totalProducts || 0
          : source.totalProducts;

        const remaining = selectedCategoryCount - source.page * source.perPage;
        const count = Math.max(0, Math.min(source.perPage, remaining));

        return Array(count).fill(0);
      }

      return [];
    },
  });

  /** The current category slug derived from route parameters. */
  readonly categorySlug = toSignal<string | null>(
    this.#route.paramMap.pipe(
      map(params => params.get('category')),
      distinctUntilChanged()
    )
  );

  /** The current category information including translated name and icon. */
  readonly category = computed<(Pick<ProductCategory, 'icon'> & { name: string }) | null>(() => {
    const slug = this.categorySlug() ?? null;

    this.#categoriesStore.currentLang();

    return this.#categoriesStore.getCategoryBySlug(slug, 'products.all');
  });

  /**
   * Adds a product to the cart with the specified quantity.
   * @param { object } params The product and quantity to add.
   */
  addToCart({ product, quantity }: { product: EcoStoreProductWithCategoryName; quantity: number }) {
    this.cartStore.addToCart(product, quantity);
  }

  /**
   * Toggles the favorite status of a product.
   * @param { string } id The ID of the product.
   */
  toggleFavorite(id: EcoStoreProductWithCategoryName['id']) {
    // TODO: Implement toggle favorite functionality
    void id;
  }

  /**
   * Navigates to the product list with updated sorting parameters.
   * @param { SortConfig } sort The new sort configuration.
   */
  public sort(sort: SortConfig) {
    this.#router.navigate([], {
      queryParams: { ...sort, page: 0 },
      queryParamsHandling: 'merge',
    });
  }
}
