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
  id: 145,
  title: 'Unisex Softstyle T-Shirt',
  description:
    "<p>The unisex soft-style t-shirt puts a new spin on casual comfort. Made from very soft materials, this tee is 100% cotton for solid colors. Heather colors and sports grey include polyester. The shoulders have twill tape for improved durability. There are no side seams. The collar is made with ribbed knitting to prevent curling damage.<br><br><strong>Disclaimer</strong>:<br>- Due to the fabric properties, the White color variant may appear off-white rather than bright white.</p><div>.:Made with 100% ring-spun cotton, a lightweight fabric (4.5 oz/yd² (153 g/m²)), this unisex t-shirt feels like a bliss to wear all year round. </div><br /><div>.:The classic fit with the crew neckline deliver a clean, versatile style that can match any occasion, whether it's formal or semi-formal. </div><br /><div>.:All shirts feature a pearlized, tear-away label for total wearing comfort. </div><br /><div>.:Made using ethically grown and harvested US cotton. Gildan is also a proud member of the US Cotton Trust Protocol ensuring ethical and sustainable means of production. This blank tee is certified by Oeko-Tex for safety and quality assurance.</div><br /><div>.:Fabric blends: Heather colors - 35% ring-spun cotton, 65% polyester;  Sport Grey and Antique colors - 90% cotton, 10% polyester, Graphite Heather - 50% ring-spun cotton, 50% polyester</div>",
  brand: 'Gildan',
  model: '64000',
  images: [
    'https://images.printify.com/66d82988a65761e5f9096537',
    'https://images.printify.com/688c5e3e13a2a2eede0edee2',
    'https://images.printify.com/66d8299ba65761e5f9096538',
    'https://images.printify.com/66d82a13cfb03ce0b106e892',
    'https://images.printify.com/688c5e3f1ef3ab8714007202',
    'https://images.printify.com/66d82a281ef7877b59007e12',
    'https://images.printify.com/66d82a39cfb03ce0b106e893',
    'https://images.printify.com/66d82a3d070d804b9409e022',
  ],
};

export const DEFAULT_PRINTIFY_PROVIDER = {
  id: 99,
  title: 'Printify Choice',
  location: {
    address1: '16085 NW 52ND Avenue',
    city: 'Miami',
    country: 'US',
    region: 'FL',
    zip: '33014',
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

      // Convert price from cents to dollars
      variant.price = formatVariantPrice(variant.price);

      return {
        ...variant,
        options: mappedOptions,
      };
    });

  const printAreas = (product?.print_areas ?? []).map((area) => {
    area.variant_ids = area.variant_ids.filter((id) =>
      variants.some((v) => v.id === id),
    );

    return area;
  });

  return { variants, printAreas };
}

export const formatVariantPrice = (price: number) => {
  if (price.toString().includes('.')) {
    return price * 100;
  }

  return price / 100;
};
