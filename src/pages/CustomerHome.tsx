import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShoppingCart, Search, User, LogOut, Package, Filter, MapPin, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";

interface Product {
  id: string;
  title: string;
  category: string;
  price: string;
  unit: string;
  stock: number;
  images: string[];
  deliveryEstimate: string;
  sellerId: string;
  sellerPincodes?: string[];
}

export default function CustomerHome() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, signOut } = useAuth();
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);
  const [pincode, setPincode] = useState<string>("");

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    queryFn: () => apiRequest("/api/products"),
  });

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    const saved = localStorage.getItem("cart");
    if (saved) {
      setCart(JSON.parse(saved));
    }
  };

  const saveCart = (newCart: string[]) => {
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
  };

  const addToCart = (productId: string) => {
    const newCart = [...cart, productId];
    saveCart(newCart);
    toast({
      title: "Success",
      description: "Product added to cart",
    });
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate("/auth");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to sign out",
        variant: "destructive",
      });
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.title.toLowerCase().includes(search.toLowerCase()) ||
      product.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "all" || product.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesPincode = !pincode || 
      (product.sellerPincodes && product.sellerPincodes.includes(pincode));
    return matchesSearch && matchesCategory && matchesPincode;
  });

  const categories = [
    { value: "all", label: "All Materials" },
    { value: "bricks", label: "Bricks" },
    { value: "cement", label: "Cement" },
    { value: "sand", label: "Sand" },
    { value: "concrete", label: "Concrete" },
    { value: "steel", label: "Steel & Iron" },
    { value: "wood", label: "Wood & Timber" },
    { value: "paint", label: "Paint & Coatings" },
    { value: "tiles", label: "Tiles & Flooring" },
    { value: "plumbing", label: "Plumbing Supplies" },
    { value: "electrical", label: "Electrical Supplies" },
    { value: "other", label: "Other Materials" },
  ];

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <nav className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            BuildKart
          </h1>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/customer/orders")}
              className="relative"
              data-testid="button-orders"
            >
              <Package className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/customer/cart")}
              className="relative"
              data-testid="button-cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {cart.length > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                >
                  {cart.length}
                </Badge>
              )}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-user-menu">
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem disabled>
                  {user?.name}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/customer/profile")} data-testid="menu-item-profile">
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleSignOut} data-testid="menu-item-signout">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search for bricks, cement, construction materials..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 h-12 text-base"
                data-testid="input-search"
              />
            </div>
            <Button
              variant="outline"
              size="lg"
              onClick={() => setShowFilters(!showFilters)}
              className="gap-2"
              data-testid="button-toggle-filters"
            >
              <Filter className="h-4 w-4" />
              Filters
              {selectedCategory !== "all" && (
                <Badge variant="secondary" className="ml-1">{selectedCategory !== "all" ? "1" : ""}</Badge>
              )}
            </Button>
          </div>

          {showFilters && (
            <Card className="p-4 bg-gradient-card">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Category</label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger data-testid="select-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Find Near You
                  </label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter your pincode for nearby products"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      data-testid="input-pincode"
                    />
                    {pincode && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setPincode("")}
                        data-testid="button-clear-pincode"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {pincode 
                      ? `Showing ${filteredProducts.length} products available for delivery to ${pincode}`
                      : "Enter your pincode to see products available in your area"}
                  </p>
                </div>
              </div>
              {selectedCategory !== "all" && (
                <Button
                  variant="link"
                  onClick={() => setSelectedCategory("all")}
                  className="mt-2"
                  data-testid="button-clear-filters"
                >
                  Clear filters
                </Button>
              )}
            </Card>
          )}

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Package className="h-4 w-4" />
            <span data-testid="text-product-count">
              {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"} found
              {selectedCategory !== "all" && ` in ${categories.find(c => c.value === selectedCategory)?.label}`}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={() => addToCart(product.id)}
            />
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No products found</p>
          </div>
        )}
      </main>
    </div>
  );
}
