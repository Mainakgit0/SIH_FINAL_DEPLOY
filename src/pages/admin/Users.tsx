import { useState, useEffect } from "react";
import { Search, Plus, MoreVertical, Mail, Phone, Shield, Trash2, Eye, EyeOff } from "lucide-react";
import { mockUsers as authUsers } from "@/lib/auth";
import { userService } from "@/lib/database";
import { activityLogger } from "@/lib/activityLogger";
import { useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "admin" | "supervisor" | "analyst" | "operator";
  region: string;
  status: "active" | "inactive";
  lastActive: string;
}

const fallbackUsers: User[] = [
  { id: "USR-001", name: "Admin", email: "admin@cwc.gov.in", phone: "+91 98765 43210", role: "admin", region: "National", status: "active", lastActive: "Just now" },
  { id: "USR-002", name: "Supervisor", email: "supervisor@cwc.gov.in", phone: "+91 98765 43211", role: "supervisor", region: "North Zone", status: "active", lastActive: "5 min ago" },
  { id: "USR-003", name: "Analyst", email: "analyst@cwc.gov.in", phone: "+91 98765 43212", role: "analyst", region: "Delhi NCR", status: "active", lastActive: "1 hour ago" },
];

const roleColors: Record<User["role"], string> = {
  admin: "bg-primary/10 text-primary",
  supervisor: "bg-accent/10 text-accent",
  analyst: "bg-chart-accent/20 text-chart-accent",
  operator: "bg-muted text-muted-foreground",
};

export default function Users() {
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [users, setUsers] = useState<User[]>(fallbackUsers);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [useDatabase, setUseDatabase] = useState(true);
  
  // Form state
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "" as User["role"] | "",
    region: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const dbUsers = await userService.getAll();
      const mapped: User[] = dbUsers.map((u, index) => ({
        id: `USR-${String(index + 1).padStart(3, '0')}`,
        name: u.name,
        email: u.email,
        phone: u.phone || "+91 98765 432" + String(10 + index),
        role: u.role as User["role"],
        region: u.region || "National",
        status: "active" as const,
        lastActive: "Recently",
      }));
      setUsers(mapped.length > 0 ? mapped : fallbackUsers);
    } catch (error) {
      console.log('Failed to load users from database:', error);
      setUseDatabase(false);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  // Validation functions
  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone: string) => {
    const digitsOnly = phone.replace(/\D/g, '');
    return digitsOnly.length === 10;
  };

  const validatePassword = (password: string) => {
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasMinLength = password.length >= 6;
    return { hasUppercase, hasLowercase, hasMinLength, isValid: hasUppercase && hasLowercase && hasMinLength };
  };

  const handleCreateUser = async () => {
    const newErrors: Record<string, string> = {};

    if (!newUser.name) newErrors.name = "Name is required";
    if (!newUser.email) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(newUser.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!newUser.phone) {
      newErrors.phone = "Phone is required";
    } else if (!validatePhone(newUser.phone)) {
      newErrors.phone = "Phone number must be exactly 10 digits";
    }
    if (!newUser.password) {
      newErrors.password = "Password is required";
    } else {
      const pwdValidation = validatePassword(newUser.password);
      if (!pwdValidation.hasMinLength) {
        newErrors.password = "Password must be at least 6 characters";
      } else if (!pwdValidation.hasUppercase) {
        newErrors.password = "Password must contain at least one uppercase letter";
      } else if (!pwdValidation.hasLowercase) {
        newErrors.password = "Password must contain at least one lowercase letter";
      }
    }
    if (!newUser.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (newUser.password !== newUser.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    if (!newUser.role) newErrors.role = "Role is required";
    if (!newUser.region) newErrors.region = "Region is required";

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    try {
      if (useDatabase) {
        const created = await userService.create({
          username: newUser.email,
          password_hash: newUser.password,
          role: newUser.role as 'admin' | 'supervisor' | 'analyst' | 'field_personnel',
          name: newUser.name,
          email: newUser.email,
          phone: newUser.phone,
          region: newUser.region,
        });
        
        // Log activity
        if (currentUser) {
          await activityLogger.logCreate('users', created.id,
            { id: currentUser.id, name: currentUser.name, role: currentUser.role },
            { newUserName: newUser.name, newUserRole: newUser.role, newUserEmail: newUser.email }
          );
        }
        
        await loadUsers();
      } else {
        // Fallback to local state
        const user: User = {
          id: `USR-${String(users.length + 1).padStart(3, '0')}`,
          name: newUser.name,
          email: newUser.email,
          phone: newUser.phone,
          role: newUser.role as User["role"],
          region: newUser.region,
          status: "active",
          lastActive: "Just now",
        };
        setUsers([...users, user]);
      }

      // Also add to local auth for immediate login capability
      const authUser = {
        id: String(authUsers.length + 1),
        username: newUser.email,
        password: newUser.password,
        role: newUser.role === 'supervisor' ? 'supervisor' as const : 'analyst' as const,
        name: newUser.name,
        email: newUser.email,
      };
      authUsers.push(authUser);
      
      alert(`User created successfully!\n\nLogin Credentials:\nEmail: ${newUser.email}\nPassword: ${newUser.password}\n\nPlease save these credentials securely.`);
      
      setIsDialogOpen(false);
      setNewUser({ name: "", email: "", phone: "", password: "", confirmPassword: "", role: "", region: "" });
      setErrors({});
    } catch (error) {
      console.error('Failed to create user:', error);
      alert('Failed to create user. Please try again.');
    }
  };

  const handleDeleteUser = async (userId: string, email: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
      if (useDatabase) {
        // Find the actual database ID
        const dbUsers = await userService.getAll();
        const dbUser = dbUsers.find(u => u.email === email);
        if (dbUser) {
          await userService.delete(dbUser.id);
          await loadUsers();
        }
      } else {
        setUsers(users.filter(u => u.id !== userId));
      }
    } catch (error) {
      console.error('Failed to delete user:', error);
      setUsers(users.filter(u => u.id !== userId));
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">User Management</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage system users and their access permissions
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Add User
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New User</DialogTitle>
                <DialogDescription>
                  Create a new user account with specific role and permissions
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input 
                    id="name" 
                    placeholder="Enter full name" 
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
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
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className={errors.email ? "border-red-500" : ""}
                  />
                  {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input 
                    id="phone" 
                    placeholder="10 digit phone number" 
                    value={newUser.phone}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setNewUser({ ...newUser, phone: value });
                    }}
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
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      className={cn("pr-10", errors.password ? "border-red-500" : "")}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                  {errors.password ? (
                    <p className="text-xs text-red-500">{errors.password}</p>
                  ) : (
                    <p className="text-xs text-muted-foreground">Min 6 characters, 1 uppercase, 1 lowercase</p>
                  )}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <div className="relative">
                    <Input 
                      id="confirmPassword" 
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Re-enter password" 
                      value={newUser.confirmPassword}
                      onChange={(e) => setNewUser({ ...newUser, confirmPassword: e.target.value })}
                      className={cn("pr-10", errors.confirmPassword ? "border-red-500" : "")}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                  {errors.confirmPassword && <p className="text-xs text-red-500">{errors.confirmPassword}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Role</Label>
                    <Select value={newUser.role} onValueChange={(value) => setNewUser({ ...newUser, role: value as User["role"] })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="supervisor">Supervisor</SelectItem>
                        <SelectItem value="analyst">Analyst</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">Only Supervisor and Analyst roles can be created</p>
                  </div>
                  <div className="grid gap-2">
                    <Label>Region</Label>
                    <Select value={newUser.region} onValueChange={(value) => setNewUser({ ...newUser, region: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select region" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="National">National</SelectItem>
                        <SelectItem value="North Zone">North Zone</SelectItem>
                        <SelectItem value="South Zone">South Zone</SelectItem>
                        <SelectItem value="East Zone">East Zone</SelectItem>
                        <SelectItem value="West Zone">West Zone</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleCreateUser}>Create User</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <div className="data-card p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="admin">Administrator</SelectItem>
                <SelectItem value="supervisor">Supervisor</SelectItem>
                <SelectItem value="analyst">Analyst</SelectItem>
                <SelectItem value="operator">Operator</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Users Table */}
        <div className="data-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Contact</th>
                  <th>Role</th>
                  <th>Region</th>
                  <th className="text-center">Status</th>
                  <th>Last Active</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user, index) => (
                  <tr
                    key={user.id}
                    className="animate-fade-in"
                    style={{ animationDelay: `${index * 30}ms`, opacity: 0 }}
                  >
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-sm font-medium text-primary">
                            {user.name.split(" ").map(n => n[0]).join("")}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-xs text-muted-foreground font-mono">{user.id}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-sm">
                          <Mail className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs">{user.email}</span>
                        </div>
                        <div className="flex items-center gap-1 text-sm">
                          <Phone className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs font-mono">{user.phone}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium", roleColors[user.role])}>
                        <Shield className="w-3 h-3 inline mr-1" />
                        {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                      </span>
                    </td>
                    <td className="text-sm">{user.region}</td>
                    <td className="text-center">
                      <span className={cn(
                        "status-badge",
                        user.status === "active" ? "status-normal" : "status-offline"
                      )}>
                        {user.status === "active" ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="text-sm text-muted-foreground">{user.lastActive}</td>
                    <td className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem 
                            className="gap-2 text-destructive"
                            onClick={() => handleDeleteUser(user.id, user.email)}
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
