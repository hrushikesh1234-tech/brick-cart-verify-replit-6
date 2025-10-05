import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Package, ShoppingBag, LogOut, Plus, Upload, X, ImagePlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function SellerDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, signOut } = useAuth();
  const [sellerId, setSellerId] = useState<string | null>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [imageFiles, setImageFiles] = useState<string[]>([]);

  useEffect(() => {
    fetchSellerData();
  }, [user]);

  const fetchSellerData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/sellers/me", {
        credentials: "include",
      });

      if (response.ok) {
        const seller = await response.json();
        if (seller) {
          setSellerId(seller.id);
          fetchProducts(seller.id);
          fetchOrders();
        }
      }
    } catch (error) {
      console.error("Failed to fetch seller data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async (sellerId: string) => {
    try {
      const response = await fetch(`/api/products/seller/${sellerId}`, {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await fetch("/api/orders", {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const validFiles: File[] = [];
    let hasInvalidFiles = false;

    for (let i = 0; i < files.length && imageFiles.length + validFiles.length < 5; i++) {
      const file = files[i];
      if (file.size > 5 * 1024 * 1024) {
        hasInvalidFiles = true;
        continue;
      }
      validFiles.push(file);
    }

    if (hasInvalidFiles) {
      toast({
        title: "Warning",
        description: "Some images were skipped (max 5MB per image)",
        variant: "destructive",
      });
    }

    if (validFiles.length === 0) return;

    const newImages: string[] = [];
    let processed = 0;

    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newImages.push(reader.result as string);
        processed++;
        if (processed === validFiles.length) {
          setImageFiles((prev) => [...prev, ...newImages].slice(0, 5));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    try {
      const productData = {
        title: formData.get("title") as string,
        category: formData.get("category") as string,
        price: formData.get("price") as string,
        unit: formData.get("unit") as string,
        stock: parseInt(formData.get("stock") as string),
        minQty: parseInt(formData.get("min_qty") as string) || 1,
        description: formData.get("description") as string,
        images: imageFiles,
        isActive: true,
      };

      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(productData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to add product");
      }

      toast({ title: "Success", description: "Product added successfully" });
      setDialogOpen(false);
      setImageFiles([]);
      if (sellerId) fetchProducts(sellerId);
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  const formatStatus = (status: string) => {
    return status.split("_").map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(" ");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <header className="bg-card border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Seller Dashboard
            </h1>
            <Button variant="outline" onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="products" className="space-y-6">
          <TabsList>
            <TabsTrigger value="products">
              <Package className="mr-2 h-4 w-4" />
              Products
            </TabsTrigger>
            <TabsTrigger value="orders">
              <ShoppingBag className="mr-2 h-4 w-4" />
              Orders
            </TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">My Products</h2>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-primary hover:bg-gradient-primary-hover">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Product
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Product</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddProduct} className="space-y-4">
                    <div>
                      <Label>Product Title *</Label>
                      <Input name="title" required />
                    </div>
                    <div>
                      <Label>Category *</Label>
                      <Select name="category" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bricks">Bricks</SelectItem>
                          <SelectItem value="cement">Cement</SelectItem>
                          <SelectItem value="sand">Sand</SelectItem>
                          <SelectItem value="concrete">Concrete</SelectItem>
                          <SelectItem value="steel">Steel & Iron</SelectItem>
                          <SelectItem value="wood">Wood & Timber</SelectItem>
                          <SelectItem value="paint">Paint & Coatings</SelectItem>
                          <SelectItem value="tiles">Tiles & Flooring</SelectItem>
                          <SelectItem value="plumbing">Plumbing Supplies</SelectItem>
                          <SelectItem value="electrical">Electrical Supplies</SelectItem>
                          <SelectItem value="other">Other Materials</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Price (₹) *</Label>
                        <Input name="price" type="number" step="0.01" required />
                      </div>
                      <div>
                        <Label>Unit *</Label>
                        <Input name="unit" placeholder="e.g., piece, bag" required />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Stock *</Label>
                        <Input name="stock" type="number" required />
                      </div>
                      <div>
                        <Label>Min Quantity</Label>
                        <Input name="min_qty" type="number" defaultValue="1" />
                      </div>
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Textarea name="description" rows={3} />
                    </div>
                    <div>
                      <Label>Product Images (Max 5)</Label>
                      <div className="space-y-4">
                        <div className="flex items-center justify-center w-full">
                          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted/30 hover:bg-muted/50 transition-colors">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                              <ImagePlus className="w-10 h-10 mb-2 text-muted-foreground" />
                              <p className="text-sm text-muted-foreground">
                                Click to upload images (up to 5 images, 5MB each)
                              </p>
                            </div>
                            <input
                              type="file"
                              className="hidden"
                              accept="image/*"
                              multiple
                              onChange={handleImageUpload}
                              data-testid="input-product-images"
                            />
                          </label>
                        </div>
                        {imageFiles.length > 0 && (
                          <div className="grid grid-cols-3 gap-2">
                            {imageFiles.map((img, idx) => (
                              <div key={idx} className="relative group">
                                <img
                                  src={img}
                                  alt={`Product ${idx + 1}`}
                                  className="w-full h-24 object-cover rounded-lg"
                                />
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="icon"
                                  className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                  onClick={() => removeImage(idx)}
                                  data-testid={`button-remove-image-${idx}`}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <Button type="submit" className="w-full bg-gradient-primary hover:bg-gradient-primary-hover">
                      Add Product
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((product) => (
                <Card key={product.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{product.title}</CardTitle>
                      <Badge>{product.category}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Price</span>
                        <span className="font-semibold">₹{product.price} / {product.unit}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Stock</span>
                        <span>{product.stock}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Status</span>
                        <Badge variant={product.is_active ? "default" : "secondary"}>
                          {product.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="orders" className="space-y-4">
            <h2 className="text-xl font-semibold">Incoming Orders</h2>
            {orders.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-xl text-muted-foreground">No orders yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <Card key={order.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">
                          Order #{order.id.slice(0, 8)}
                        </CardTitle>
                        <Badge>{formatStatus(order.status)}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="font-semibold">Items:</span>
                          {order.items.map((item: any, idx: number) => (
                            <div key={idx} className="ml-4">
                              {item.title} × {item.quantity}
                            </div>
                          ))}
                        </div>
                        <div className="flex justify-between">
                          <span>Total</span>
                          <span className="font-semibold">₹{order.total}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Payment</span>
                          <span className="capitalize">{order.payment_method}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
