import { Package, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

interface ProductCardProps {
  product: {
    id: string;
    title: string;
    category: string;
    price: string;
    unit: string;
    stock: number;
    images: string[];
    deliveryEstimate: string;
  };
  onAddToCart?: (productId: string) => void;
  onViewDetails?: (productId: string) => void;
}

export const ProductCard = ({ product, onAddToCart, onViewDetails }: ProductCardProps) => {
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const hasMultipleImages = product.images && product.images.length > 1;

  const handleImageClick = (index: number) => {
    setSelectedImageIndex(index);
    setImageDialogOpen(true);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % product.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length);
  };

  return (
    <>
      <Card className="overflow-hidden hover:shadow-elevated transition-all duration-300 group">
        <div className="aspect-square bg-gradient-card relative overflow-hidden">
          {product.images && product.images.length > 0 ? (
            <div className="relative h-full w-full">
              <img
                src={product.images[currentImageIndex]}
                alt={product.title}
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                onClick={() => handleImageClick(currentImageIndex)}
                data-testid={`image-product-${product.id}`}
              />
              <Button
                variant="secondary"
                size="icon"
                className="absolute top-2 left-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleImageClick(currentImageIndex)}
                data-testid="button-maximize-image"
              >
                <Maximize2 className="h-4 w-4" />
              </Button>
              {hasMultipleImages && (
                <>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation();
                      prevImage();
                    }}
                    data-testid="button-prev-image"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation();
                      nextImage();
                    }}
                    data-testid="button-next-image"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                    {product.images.map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === currentImageIndex
                            ? "w-6 bg-white"
                            : "w-1.5 bg-white/50"
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center">
              <Package className="h-16 w-16 text-muted-foreground" />
            </div>
          )}
          <Badge className="absolute top-2 right-2 bg-gradient-primary text-white shadow-lg">
            {product.category}
          </Badge>
        </div>
      <CardContent className="p-4 space-y-2">
        <h3 className="font-semibold text-lg line-clamp-1">{product.title}</h3>
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            ₹{Number(product.price).toFixed(2)}
          </span>
          <span className="text-sm text-muted-foreground">per {product.unit}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Stock: {product.stock}</span>
          <span className="text-muted-foreground">{product.deliveryEstimate}</span>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex gap-2">
        {onViewDetails && (
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => onViewDetails(product.id)}
          >
            View Details
          </Button>
        )}
        {onAddToCart && (
          <Button
            className="flex-1 bg-gradient-primary hover:bg-gradient-primary-hover"
            onClick={() => onAddToCart(product.id)}
            disabled={product.stock === 0}
          >
            {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
          </Button>
        )}
      </CardFooter>
    </Card>

      <Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
        <DialogContent className="max-w-4xl">
          <div className="relative">
            {product.images && product.images.length > 0 && (
              <Carousel className="w-full" opts={{ startIndex: selectedImageIndex }}>
                <CarouselContent>
                  {product.images.map((img, idx) => (
                    <CarouselItem key={idx}>
                      <img
                        src={img}
                        alt={`${product.title} - Image ${idx + 1}`}
                        className="w-full h-auto max-h-[70vh] object-contain rounded-lg"
                        data-testid={`dialog-image-${idx}`}
                      />
                    </CarouselItem>
                  ))}
                </CarouselContent>
                {product.images.length > 1 && (
                  <>
                    <CarouselPrevious className="left-2" />
                    <CarouselNext className="right-2" />
                  </>
                )}
              </Carousel>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
