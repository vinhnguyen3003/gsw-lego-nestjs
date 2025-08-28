import { PaginationDTO } from '@shared/models/pagination.dto';

export function normalizePrintifyPaginateResult(dto: PaginationDTO) {
  const limit = dto.limit || 10;
  const offset = dto.offset || 0;

  const page = Math.floor(offset / limit) + 1;

  return {
    limit,
    page,
  };
}

export const DEFAULT_PRINTIFY_BLUEPRINT = {
  id: 6,
  title: 'Unisex Heavy Cotton Tee',
  description:
    '<p>The unisex heavy cotton tee is the basic staple of any wardrobe. It is the foundation upon which casual fashion grows. All it needs is a personalized design to elevate things to profitability. The specially spun fibers provide a smooth surface for premium printing vividity and sharpness. No side seams mean there are no itchy interruptions under the arms. The shoulders have tape for improved durability.<br><br><strong>Disclaimer</strong>:<br>- Due to the fabric properties, the White color variant may appear off-white rather than bright white.</p><div>.:Made with medium fabric (5.3 oz/yd² (180 g/m²)) consisting of 100% cotton for year-round comfort that is sustainable and highly durable. </div><br /><div>.:The classic fit of this shirt ensures a comfy, relaxed wear while the crew neckline adds that neat, timeless look that can blend into any occasion, casual or semi-formal.</div><br /><div>.:The tear-away label means a scratch-free experience with no irritation or discomfort whatsoever.</div><br /><div>.:Made using 100% US cotton that is ethically grown and harvested. Gildan is also a proud member of the US Cotton Trust Protocol ensuring ethical and sustainable means of production. This blank tee is certified by Oeko-Tex for safety and quality assurance.</div>',
  brand: 'Gildan',
  model: '5000',
  images: [
    'https://images.printify.com/66d81786ae1f0775ec0aef82',
    'https://images.printify.com/688c5938e95f9e0cdf09c1b2',
    'https://images.printify.com/6849090329160f4f0c009e72',
    'https://images.printify.com/66d817a1ae1f0775ec0aef83',
    'https://images.printify.com/66d8179e24a2566c980b1bd5',
    'https://images.printify.com/66d8178f24a2566c980b1bd3',
    'https://images.printify.com/688c59a21f3c8f2774055c62',
    'https://images.printify.com/66d817ad0372654ad000a943',
    'https://images.printify.com/66d817a5ae1f0775ec0aef84',
    'https://images.printify.com/66d817a9a3c95cfed203d253',
    'https://images.printify.com/66d8179324a2566c980b1bd4',
    'https://images.printify.com/66d817960372654ad000a942',
    'https://images.printify.com/66d8179a5badd9cfe202cd82',
  ],
};

export const DEFAULT_PRINTIFY_PROVIDER = {
  id: 87,
  title: 'Print Logistic',
  location: {
    address1: '7R Warehouse',
    address2: 'Transmisyjna 5',
    city: 'Łódź',
    country: 'PL',
    region: '',
    zip: '92-410',
  },
};

export const DEFAULT_SHOP =
  // {
  //   id: 23900653,
  //   title: 'PODBrick.com',
  //   sales_channel: 'shopify',
  //   type: 'production ',
  // }
  {
    id: 23966509,
    title: 'podbrick-staging',
    sales_channel: 'shopify',
    type: 'staging',
  };

export const DEFAULT_PRODUCT_BASE_ID = '68afe1b8d30d17df120dd59d';

export function extractEnabledVariants(product: any): any[] {
  return product.variants
    .filter((v) => v.is_enabled === true)
    .map((v) => {
      let color: string | null = null;
      let size: string | null = null;

      product.options.forEach((opt, idx) => {
        const valueId = v.options[idx];
        const valueTitle = opt.values.find((val) => val.id === valueId)?.title;

        if (!valueTitle) return;

        const optNameLower = opt.name.toLowerCase();
        if (optNameLower.includes('color')) color = valueTitle;
        if (optNameLower.includes('size')) size = valueTitle;
      });

      return {
        id: v.id,
        sku: v.sku,
        price: v.price,
        color,
        size,
      };
    });
}

export function mapEnabledVariantsWithOptions(product: any) {
  const valueIdToOption = new Map<number, any>();

  for (const opt of product.options) {
    for (const v of opt.values) {
      valueIdToOption.set(v.id, {
        name: opt.name,
        type: opt.type,
        id: v.id,
        title: v.title,
        hex:
          Array.isArray(v.colors) && v.colors.length > 0
            ? v.colors[0]
            : undefined,
      });
    }
  }

  const variants = product.variants
    .filter((v) => v.is_enabled === true)
    .map((v) => {
      const mapped = v.options
        .map((valueId) => valueIdToOption.get(valueId))
        .filter((x) => Boolean(x));

      return { ...v, options: mapped };
    });

  return {
    variants,
  };
}

export function mapVariantWithOptions(product: any) {
  const valueIdToOption = new Map<number, any>();

  for (const opt of product?.options ?? []) {
    for (const v of opt?.values ?? []) {
      valueIdToOption.set(v.id, {
        name: opt.name,
        type: opt.type,
        id: v.id,
        title: v.title,
        hex:
          Array.isArray(v.colors) && v.colors.length > 0
            ? v.colors[0]
            : undefined,
      });
    }
  }

  const variants = (product?.variants ?? [])
    .filter((v: any) => v?.is_enabled === true)
    .map((variant: any) => {
      const mappedOptions = (variant?.options ?? [])
        .map((valueId: number) => valueIdToOption.get(valueId))
        .filter((x: any) => Boolean(x));

      return {
        ...variant,
        options: mappedOptions,
      };
    });

  return {
    variants,
    printArea: product?.print_areas,
  };
}
