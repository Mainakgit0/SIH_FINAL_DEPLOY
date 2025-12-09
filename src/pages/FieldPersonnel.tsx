import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Search, Plus, MoreVertical, Trash2, Eye, EyeOff, Phone, Mail, User } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { userService } from "@/lib/database";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { mockUsers } from "@/lib/auth";

interface FieldPerson {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: "active" | "inactive";
  created_at: string;
}

const mockFieldPersonnel: FieldPerson[] = [
  { id: "FP001", name: "Sunita Devi", email: "sunita@cwc.gov.in", phone: "9876543210", status: "active", created_at: "2024-12-01" },
  { id: "FP002", name: "Rajesh Kumar", email: "rajesh@cwc.gov.in", phone: "9876543211", status: "active", created_at: "2024-12-02" },
  { id: "FP003", name: "Meera Sharma", email: "meera@cwc.gov.in", phone: "9876543212", status: "inactive", created_at: "2024-11-15" },
];

export default function FieldPersonnel() {
  const { user } = useAuth();
  const [personnel, setPersonnel] = useState<FieldPerson[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const [newPerson, setNewPerson] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    fetchPersonnel();
  }, []);

  const fetchPersonnel = async () => {
    try {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("role", "field_personnel")
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      const mapped: FieldPerson[] = (data || []).map((u) => ({
        id: u.username, // Username stores the FP ID
        name: u.name,
        email: u.email,
        phone: u.phone || "",
        status: "active" as const,
        created_at: u.created_at,
      }));
      
      // Sync with mockUsers for fallback authentication
      if (data) {
        data.forEach((u) => {
          const exists = mockUsers.find(m => m.username === u.username);
          if (!exists && u.username.startsWith('FP')) {
            mockUsers.push({
              id: u.id,
              username: u.username,
              password: u.password_hash,
              role: 'field_personnel',
              name: u.name,
              email: u.email,
            });
          }
        });
      }
      
      setPersonnel(mapped.length > 0 ? mapped : mockFieldPersonnel);
    } catch (error) {
      console.log("Using mock data for field personnel");
      setPersonnel(mockFieldPersonnel);
    } finally {
      setLoading(false);
    }
  };

  const filteredPersonnel = personnel.filter((person) =>
    person.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    person.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    person.phone.includes(searchTerm)
  );

  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePhone = (phone: string) => phone.replace(/\D/g, '').length === 10;
  const validatePassword = (password: string) => {
    return password.length >= 6 && /[A-Z]/.test(password) && /[a-z]/.test(password);
  };

  const generateNextId = async (): Promise<string> => {
    try {
      // Get the highest FP number from database
      const { data } = await supabase
        .from("users")
        .select("username")
        .eq("role", "field_personnel")
        .like("username", "FP%")
        .order("username", { ascending: false })
        .limit(1);
      
      if (data && data.length > 0) {
        const lastId = data[0].username;
        const num = parseInt(lastId.replace("FP", ""), 10);
        return `FP${String(num + 1).padStart(3, '0')}`;
      }
      return "FP001";
    } catch {
      // Fallback to local count
      const fpCount = personnel.filter(p => p.id.startsWith("FP")).length;
      return `FP${String(fpCount + 1).padStart(3, '0')}`;
    }
  };

  const handleCreatePerson = async () => {
    const newErrors: Record<string, string> = {};

    if (!newPerson.name) newErrors.name = "Name is required";
    if (!newPerson.email) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(newPerson.email)) {
      newErrors.email = "Invalid email format";
    }
    if (!newPerson.phone) {
      newErrors.phone = "Phone is required";
    } else if (!validatePhone(newPerson.phone)) {
      newErrors.phone = "Phone must be 10 digits";
    }
    if (!newPerson.password) {
      newErrors.password = "Password is required";
    } else if (!validatePassword(newPerson.password)) {
      newErrors.password = "Min 6 chars, 1 uppercase, 1 lowercase";
    }
    if (newPerson.password !== newPerson.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    // Generate the next FP ID
    const fpId = await generateNextId();
    
    try {
      await userService.create({
        username: fpId, // Use generated ID as username for login
        password_hash: newPerson.password,
        role: "field_personnel",
        name: newPerson.name,
        email: newPerson.email,
        phone: newPerson.phone,
      });
    } catch (error) {
      console.error("Failed to create in database:", error);
    }
    
    // Also add to local mockUsers for fallback authentication
    mockUsers.push({
      id: fpId,
      username: fpId,
      password: newPerson.password,
      role: 'field_personnel',
      name: newPerson.name,
      email: newPerson.email,
    });
    
    // Add to local state
    const person: FieldPerson = {
      id: fpId,
      name: newPerson.name,
      email: newPerson.email,
      phone: newPerson.phone,
      status: "active",
      created_at: new Date().toISOString(),
    };
    setPersonnel([person, ...personnel]);

    alert(`Field Personnel created!\n\nLogin Credentials:\nID: ${fpId}\nPassword: ${newPerson.password}\n\nShare these credentials securely.`);
    
    setIsDialogOpen(false);
    setNewPerson({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
    setErrors({});
  };

  const handleDelete = async (fpId: string) => {
    if (!confirm("Are you sure you want to delete this field personnel?")) return;
    
    try {
      const { data } = await supabase
        .from("users")
        .select("id")
        .eq("username", fpId)
        .single();
      
      if (data) {
        await userService.delete(data.id);
      }
      fetchPersonnel();
    } catch (error) {
      setPersonnel(personnel.filter(p => p.id !== fpId));
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Field Personnel Details</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage field personnel accounts and credentials
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Add Field Personnel
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Field Personnel</DialogTitle>
                <DialogDescription>
                  Create login credentials for field personnel to use in the mobile app
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    placeholder="Enter full name"
                    value={newPerson.name}
                    onChange={(e) => setNewPerson({ ...newPerson, name: e.target.value })}
                    className={errors.name ? "border-red-500" : ""}
                  />
                  {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="user@cwc.gov.in"
                    value={newPerson.email}
                    onChange={(e) => setNewPerson({ ...newPerson, email: e.target.value })}
                    className={errors.email ? "border-red-500" : ""}
                  />
                  {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    placeholder="10 digit phone number"
                    value={newPerson.phone}
                    onChange={(e) => setNewPerson({ ...newPerson, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    className={errors.phone ? "border-red-500" : ""}
                    maxLength={10}
                  />
                  {errors.phone && <p className="text-xs text-red-500">{errors.phone}</p>}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
                      value={newPerson.password}
                      onChange={(e) => setNewPerson({ ...newPerson, password: e.target.value })}
                      className={cn("pr-10", errors.password ? "border-red-500" : "")}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                  {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Re-enter password"
                      value={newPerson.confirmPassword}
                      onChange={(e) => setNewPerson({ ...newPerson, confirmPassword: e.target.value })}
                      className={cn("pr-10", errors.confirmPassword ? "border-red-500" : "")}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                  {errors.confirmPassword && <p className="text-xs text-red-500">{errors.confirmPassword}</p>}
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleCreatePerson}>Create</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">{personnel.length}</div>
              <p className="text-sm text-muted-foreground">Total Personnel</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-green-500">
                {personnel.filter(p => p.status === "active").length}
              </div>
              <p className="text-sm text-muted-foreground">Active</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-gray-500">
                {personnel.filter(p => p.status === "inactive").length}
              </div>
              <p className="text-sm text-muted-foreground">Inactive</p>
            </CardContent>
          </Card>
        </div>

        {/* Search & Table */}
        <Card>
          <CardHeader>
            <CardTitle>Personnel List</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Loading...</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPersonnel.map((person) => (
                    <TableRow key={person.id}>
                      <TableCell className="font-mono text-sm">{person.id}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <User className="w-4 h-4 text-primary" />
                          </div>
                          {person.name}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-xs">
                            <Mail className="w-3 h-3" /> {person.email}
                          </div>
                          <div className="flex items-center gap-1 text-xs">
                            <Phone className="w-3 h-3" /> {person.phone}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={person.status === "active" 
                          ? "bg-green-500/20 text-green-500" 
                          : "bg-gray-500/20 text-gray-500"}>
                          {person.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {new Date(person.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              className="gap-2 text-destructive"
                              onClick={() => handleDelete(person.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
