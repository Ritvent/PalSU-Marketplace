import { notFound } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PhotoGallery } from "@/components/photo-gallery";
import { SellerInfoCard } from "@/components/seller-info-card";
import { Breadcrumb } from "@/components/breadcrumb";
import { MeetupInfo } from "@/components/meetup-info";
import { ListingActions } from "@/components/listing-actions";
import { ListingCard } from "@/components/listing-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Clock,
  Flag,
  Eye,
  Handshake,
  Tag,
  Warning,
  PencilSimple,
} from "@phosphor-icons/react/dist/ssr";
import { getListingById, getRelatedListings } from "@/lib/actions/listings";
import { isListingSaved } from "@/lib/actions/saved";
import { createClient } from "@/lib/supabase-server";
import {
  formatTimeAgo,
  formatCondition,
  getCoverImage,
  getSellerName,
} from "@/lib/listing-helpers";

// ─── Types ────────────────────────────────────────────────────────────────────

interface PageProps {
  params: Promise<{ id: string }>;
}

// ─── Condition Badge Colors ───────────────────────────────────────────────────

const conditionColors: Record<string, string> = {
  new: "bg-green-100 text-green-800",
  like_new: "bg-emerald-100 text-emerald-800",
  good: "bg-blue-100 text-blue-800",
  fair: "bg-amber-100 text-amber-800",
  poor: "bg-red-100 text-red-800",
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function ListingDetailPage({ params }: PageProps) {
  const { id } = await params;

  // Fetch listing data
  const listing = await getListingById(id);
  if (!listing) notFound();

  // Check if listing is unavailable (sold or deleted)
  const isUnavailable = listing.status === "sold" || listing.status === "deleted";

  // Get current user (auth check for save/message buttons)
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Check if user has saved this listing
  const saved = user ? await isListingSaved(id) : false;

  // Fetch related listings from same seller
  const related = listing.seller
    ? await getRelatedListings(id, listing.seller.id)
    : [];

  // Build photo array sorted by order
  const photos = (listing.listing_images ?? [])
    .sort((a, b) => a.order - b.order)
    .map((img) => img.image_url);

  const seller = listing.seller;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-6">
          {/* Breadcrumb */}
          <Breadcrumb
            items={[
              { label: "Listings", href: "/listings" },
              { label: listing.title },
            ]}
          />

          {/* Unavailable Banner */}
          {isUnavailable && (
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <Warning className="size-5 shrink-0 text-amber-600" />
              <div>
                <p className="font-semibold text-amber-800">
                  This listing is no longer available
                </p>
                <p className="text-sm text-amber-600">
                  {listing.status === "sold"
                    ? "This item has already been sold."
                    : "This listing has been removed."}
                </p>
              </div>
            </div>
          )}

          {/* Main Layout: Photo + Details */}
          <div className="mt-6 grid gap-8 lg:grid-cols-5">
            {/* Photo Gallery */}
            <div className="lg:col-span-3">
              <PhotoGallery photos={photos} alt={listing.title} />
            </div>

            {/* Listing Details Sidebar */}
            <div className="flex flex-col gap-6 lg:col-span-2">
              
              {/* Primary Info Block */}
              <div className="flex flex-col gap-5 border-b pb-6">
                {/* Title & Status */}
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    {/* Status badge for sold/reserved */}
                    {listing.status === "sold" && (
                      <Badge className="bg-red-100 text-red-700 shadow-sm border-0 font-medium">Sold</Badge>
                    )}
                    {listing.status === "reserved" && (
                      <Badge className="bg-yellow-100 text-yellow-700 shadow-sm border-0 font-medium">
                        Reserved
                      </Badge>
                    )}
                    <Badge variant="secondary" className="shadow-sm border-0 font-medium text-xs">{listing.category}</Badge>
                    <Badge
                      className={`shadow-sm border-0 font-medium text-xs ${
                        conditionColors[listing.condition] ?? "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {formatCondition(listing.condition)}
                    </Badge>
                  </div>
                  
                  <h1 className="text-2xl font-bold text-foreground text-balance mt-1 mb-3">
                    {listing.title}
                  </h1>

                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                      <p className="text-4xl font-bold text-primary tracking-tight">
                        ₱{listing.price.toLocaleString()}
                      </p>
                      {listing.is_negotiable && (
                        <Badge
                          variant="outline"
                          className="gap-1 border-green-300 bg-green-50 text-green-700 mx-2 shadow-sm font-medium"
                        >
                          <Handshake className="size-3.5" />
                          Negotiable
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Clock className="size-4" />
                    Posted {formatTimeAgo(listing.created_at)}
                  </span>
                  
                  <div className="flex items-center gap-3">
                     {/* Updated time */}
                     {/* Views count */}
                    <div className="flex items-center gap-1 font-medium">
                      <Eye className="size-4" />
                      {(listing.views_count ?? 0).toLocaleString()} views
                    </div>
                  </div>
                </div>
                
                {/* Description */}
                <div className="mt-2 text-foreground/90">
                  <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Item Description
                  </h2>
                  <p className="max-w-[70ch] whitespace-pre-line text-[15px] leading-relaxed text-foreground/90">
                    {listing.description ?? "No description provided."}
                  </p>
                </div>

                <div className="mt-2 text-foreground">
                  <MeetupInfo spots={listing.tags?.filter((t) => t.startsWith("meetup:")).map((t) => t.replace("meetup:", ""))} />
                </div>
              </div>

              {/* Action Buttons (client component) */}
              {!isUnavailable ? (
                <div className="border-b pb-6">
                  <ListingActions
                    listingId={listing.id}
                    sellerId={listing.seller_id}
                    currentUserId={user?.id ?? null}
                    initialSaved={saved}
                  />
                </div>
              ) : null}

              {/* Seller Info */}
              {seller && (
                <div className="border-b pb-5">
                   <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                     Seller Information
                   </h2>
                   <SellerInfoCard seller={seller} />
                </div>
              )}

              {/* Tags & Report */}
              <div className="flex flex-col gap-4 pt-2">
                {/* Tags */}
                {listing.tags && listing.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 items-center">
                    <Tag className="size-4 text-muted-foreground" />
                    {listing.tags.map((tag) => (
                      <Link key={tag} href={`/listings?search=${encodeURIComponent(tag)}`}>
                        <Badge
                          variant="secondary"
                          className="cursor-pointer transition-colors hover:bg-muted font-normal text-xs text-foreground/70 border-0"
                        >
                          {tag}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Report */}
                <button className="self-start flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive">
                  <Flag className="size-3.5" />
                  Report this listing
                </button>
              </div>
            </div>
          </div>

          {/* More from this Seller */}
          {related.length > 0 && (
            <section className="mt-12 border-t pt-10">
              <h2 className="mb-6 text-xl font-bold text-foreground">
                More from this Seller
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {related.map((r) => {
                  const imgs = r.listing_images as {
                    image_url: string;
                    is_cover: boolean;
                    order: number;
                  }[];
                  const s = r.seller as {
                    full_name: string;
                    avatar_url: string | null;
                  };
                  const cover =
                    imgs?.find((i) => i.is_cover)?.image_url ??
                    imgs?.[0]?.image_url ??
                    "";
                  return (
                    <ListingCard
                      key={r.id as string}
                      id={r.id as string}
                      title={r.title as string}
                      price={r.price as number}
                      category={r.category as string}
                      condition={formatCondition(r.condition as string)}
                      sellerName={s?.full_name ?? "PSU Student"}
                      sellerAvatar={s?.avatar_url ?? ""}
                      timePosted={formatTimeAgo(r.created_at as string)}
                      imageUrl={cover}
                    />
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Spacer for mobile sticky bottom bar */}
      {!isUnavailable && <div className="h-16 lg:hidden" />}

      <Footer />
    </div>
  );
}
