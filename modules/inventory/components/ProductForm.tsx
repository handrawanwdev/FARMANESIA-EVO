import React, { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Product,
  // mockCategories,
  // mockPriceGroups,
  // mockManufacturers,
  // mockSuppliers
} from "../types";
import {
  FaBarcode,
  FaUpload,
  FaSave,
  FaTimes,
  // FaPlus,
  // FaMinus,
  FaCalculator,
  FaCapsules,
  // FaPills,
  FaBoxes,
  FaLayerGroup,
  // FaCubes,
  FaInfoCircle
} from "react-icons/fa";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
// import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
// import { Badge } from "@/components/ui/badge";
import { DrugClassification, getDrugClassInfo } from "../utils/drug-classifications";

// Mock data untuk unit produk
const mockProductUnits = [
  { id: "1", name: "Box", code: "BOX", isBaseUnit: false },
  { id: "2", name: "Strip", code: "STRIP", isBaseUnit: false },
  { id: "3", name: "Blister", code: "BLST", isBaseUnit: false },
  { id: "4", name: "Tablet", code: "TAB", isBaseUnit: true },
  { id: "5", name: "Kapsul", code: "CAP", isBaseUnit: true },
  { id: "6", name: "Sachet", code: "SCHT", isBaseUnit: false },
  { id: "7", name: "Botol", code: "BTL", isBaseUnit: false },
  { id: "8", name: "Ampul", code: "AMP", isBaseUnit: false },
  { id: "9", name: "Vial", code: "VIAL", isBaseUnit: false },
  { id: "10", name: "Pot", code: "POT", isBaseUnit: false },
  { id: "11", name: "Tube", code: "TUBE", isBaseUnit: false },
  { id: "12", name: "Piece", code: "PCS", isBaseUnit: true },
  { id: "13", name: "Pak", code: "PAK", isBaseUnit: false },
  { id: "14", name: "Set", code: "SET", isBaseUnit: false },
  { id: "15", name: "Roll", code: "ROLL", isBaseUnit: false },
];

interface ProductFormProps {
  product?: any;
  categories: any;
  racks: any;
  manufactures: any;
  suppliers: any;
  onSubmit: (product: any) => void;
  onCancel: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({ product, categories, racks, manufactures, suppliers, onSubmit, onCancel }) => {
  const emptyDrugClass = {
    drug_class: "",
    requirements: "",
    storage_requirements: "",
    requires_prescription: false,
    is_active: true
  }
  // const initialFormState = {
  //   // tenant_id: product?.tenant_id || "01991e68-bbf7-735f-8b32-c4d37d879e46",
  //   name: product?.name || "",
  //   sku: product?.sku || "",
  //   barcode: product?.barcode || "",
  //   brand: product?.brand || "",
  //   product_type: product?.product_type || "",
  //   rack_id: product?.rack_id || "",
  //   description: product?.description || "",
  //   image_url: product?.image_url || "",
  //   category_id: product?.category_id || "",
  //   manufacture_id: product?.manufacture_id || "",
  //   supplier_id: product?.supplier_id || "",
  //   min_stock: product?.min_stock || 0,
  //   buffer_stock: product?.buffer_stock || 0,
  //   max_stock: product?.max_stock || 0,
  //   unit: product?.unit || "",
  //   requires_batch: product?.requires_batch || true,
  //   requires_expiry: product?.requires_expiry || true,
  //   is_active: product?.is_active || true,
  //   packaging_primary: product?.packaging_primary || {
  //     name: "",
  //     quantity: 0,
  //   },
  //   packaging_secondary: product?.packaging_secondary || {
  //     name: "",
  //     quantity: 0,
  //   },
  //   packaging_tertiary: product?.packaging_tertiary || {
  //     name: "",
  //     quantity: 0,
  //   },
  //   drug_regulations: product?.drug_regulations || {
  //     drug_class: "",
  //     requirements: "",
  //     storage_requirements: "",
  //     requires_prescription: false,
  //     is_active: true
  //   },
  //   product_prices: product?.product_prices || [
  //     {
  //       product_id: "01991e77-d925-79c2-b342-1cf8c493fb55",
  //       customer_group_id: "0199151a-6bdc-7bdc-a30d-4489b3357164",
  //       base_price: 0,
  //       discount_percent: 0,
  //       final_price: 0,
  //       is_active: true,
  //       created_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString(),
  //       updated_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString()
  //     },
  //     {
  //       product_id: "01991e77-d925-79c2-b342-1cf8c493fb55",
  //       customer_group_id: "0199151a-6bdc-7262-be3a-c43273a10734",
  //       base_price: 0,
  //       discount_percent: 10.0,
  //       final_price: 0,
  //       is_active: true,
  //       created_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString(),
  //       updated_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString()
  //     },
  //     {
  //       product_id: "01991e77-d925-79c2-b342-1cf8c493fb55",
  //       customer_group_id: "0199151a-6bdc-70e3-b751-427a79646548",
  //       base_price: 0,
  //       discount_percent: 20.0,
  //       final_price: 0,
  //       is_active: true,
  //       created_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString(),
  //       updated_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString()
  //     },
  //     {
  //       product_id: "01991e77-d925-79c2-b342-1cf8c493fb55",
  //       customer_group_id: "0199151a-6bdc-7bea-9719-8142041b16ba",
  //       base_price: 0,
  //       discount_percent: 25.0,
  //       final_price: 0,
  //       is_active: true,
  //       created_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString(),
  //       updated_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString()
  //     },
  //     {
  //       product_id: "01991e77-d925-79c2-b342-1cf8c493fb55",
  //       customer_group_id: "0199151a-6bdc-740b-b0a6-798772f30454",
  //       base_price: 0,
  //       discount_percent: 30.0,
  //       final_price: 0,
  //       is_active: true,
  //       created_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString(),
  //       updated_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString()
  //     }
  //   ],
  //   buy_price: 0,
  //   sell_price: 0,
  // };

  const initialFormState = {
    // tenant_id: product?.tenant_id || "01991e68-bbf7-735f-8b32-c4d37d879e46",
    name: product?.name || "Amoxilin",
    sku: product?.sku || "AMX-500-TAB",
    barcode: product?.barcode || "897756463761",
    brand: product?.brand || "AMOX",
    product_type: product?.product_type || "generic",
    rack_id: product?.rack_id || "f2d40e6d-af5b-49ab-9875-3f1085112a98",
    description: product?.description || "Sudah bagus semua",
    image_url: product?.image_url || "",
    category_id: product?.category_id || "5d9dd263-543e-4eeb-b371-99f0dc6233d0",
    manufacture_id: product?.manufacture_id || "7d38dec2-5c1d-4f26-aa3f-c276df1827ce",
    supplier_id: product?.supplier_id || "01991e68-bbf7-7857-9ca7-264af46a2c4c",
    min_stock: product?.min_stock || 100,
    buffer_stock: product?.buffer_stock || 50,
    max_stock: product?.max_stock || 1000,
    unit: product?.unit || "tablet",
    requires_batch: product?.requires_batch || true,
    requires_expiry: product?.requires_expiry || true,
    is_active: product?.is_active || true,
    packaging_primary: product?.packaging_primary || {
      name: "Box",
      quantity: 10,
    },
    packaging_secondary: product?.packaging_secondary || {
      name: "Strip",
      quantity: 100,
    },
    packaging_tertiary: product?.packaging_tertiary || {
      name: "Tablet",
      quantity: 1000,
    },
    drug_regulations: product?.drug_regulations || {
      drug_class: "Obat Bebas",
      requirements: "Obat yang dapat dibeli bebas tanpa resep dokter",
      storage_requirements: "Suhu ruangan, terhindar dari sinar matahari langsung",
      requires_prescription: false,
      is_active: true
    },
    product_prices: product?.product_prices || [
      {
        product_id: "01991e77-d925-79c2-b342-1cf8c493fb55",
        customer_group_id: "0199151a-6bdc-7bdc-a30d-4489b3357164",
        base_price: 5000,
        discount_percent: 0,
        final_price: 5000,
        is_active: true,
        created_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString(),
        updated_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString()
      },
      {
        product_id: "01991e77-d925-79c2-b342-1cf8c493fb55",
        customer_group_id: "0199151a-6bdc-7262-be3a-c43273a10734",
        base_price: 4900,
        discount_percent: 10.0,
        final_price: 4410,
        is_active: true,
        created_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString(),
        updated_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString()
      },
      {
        product_id: "01991e77-d925-79c2-b342-1cf8c493fb55",
        customer_group_id: "0199151a-6bdc-70e3-b751-427a79646548",
        base_price: 4800,
        discount_percent: 20.0,
        final_price: 3840,
        is_active: true,
        created_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString(),
        updated_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString()
      },
      {
        product_id: "01991e77-d925-79c2-b342-1cf8c493fb55",
        customer_group_id: "0199151a-6bdc-7bea-9719-8142041b16ba",
        base_price: 4700,
        discount_percent: 25.0,
        final_price: 3525,
        is_active: true,
        created_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString(),
        updated_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString()
      },
      {
        product_id: "01991e77-d925-79c2-b342-1cf8c493fb55",
        customer_group_id: "0199151a-6bdc-740b-b0a6-798772f30454",
        base_price: 4500,
        discount_percent: 30.0,
        final_price: 3150,
        is_active: true,
        created_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString(),
        updated_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString()
      }
    ],
    buy_price: 5000,
    sell_price: 7000,
  };

  const [formData, setFormData] = useState<any>(initialFormState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [imagePreview, setImagePreview] = useState<string | null>(product?.image_url || null);
  const [activeTab, setActiveTab] = useState<string>("general");
  // const [calculatePrices, setCalculatePrices] = useState<boolean>(true);

  // const isValidValue = (value: any): boolean => {
  //   if (typeof value === "boolean") return true; // abaikan boolean
  //   if (typeof value === "number") return true;  // angka apapun (termasuk 0) valid
  //   if (typeof value === "string") return value.trim() !== ""; // string wajib terisi
  //   if (Array.isArray(value)) return value.every(isValidValue); // cek semua item dalam array
  //   if (typeof value === "object" && value !== null) {
  //     return Object.values(value).every(isValidValue); // recursive untuk nested object
  //   }
  //   return false;
  // };

  // const isFormValid = isValidValue(formData);

  const optionalFields = ["deleted_at"];

  const isValidValue = (value: any, key?: string): boolean => {
    if (optionalFields.includes(key || "")) {
      return true; // abaikan validasi untuk field opsional
    }

    if (typeof value === "boolean") return true; // abaikan boolean
    if (typeof value === "number") return true;  // angka apapun valid, termasuk 0
    if (typeof value === "string") return value.trim() !== ""; // string wajib isi
    if (Array.isArray(value)) return value.every((item) => isValidValue(item)); // cek isi array

    if (typeof value === "object" && value !== null) {
      return Object.entries(value).every(([childKey, childValue]) =>
        isValidValue(childValue, childKey)
      );
    }

    return false;
  };

  const isFormValid = isValidValue(formData);

  // Computed property untuk menghitung harga per unit
  // const unitPrices = useMemo(() => {
  //   if (!formData.packaging_primary || !calculatePrices) return null;

  //   const { primaryUnit, secondaryUnit, tertiaryUnit, secondaryQty, tertiaryQty } = formData.packageInfo;
  //   const primaryPrice = Number(formData.purchasePrice) || 0;
  //   const sellingPrice = Number(formData.sellingPrice) || 0;

  //   let secondaryPrice = 0;
  //   let tertiaryPrice = 0;

  //   if (secondaryQty && secondaryQty > 0) {
  //     secondaryPrice = primaryPrice / secondaryQty;

  //     if (tertiaryQty && tertiaryQty > 0) {
  //       tertiaryPrice = secondaryPrice / tertiaryQty;
  //     }
  //   }

  //   // Harga jual
  //   let secondarySellingPrice = 0;
  //   let tertiarySellingPrice = 0;

  //   if (secondaryQty && secondaryQty > 0) {
  //     secondarySellingPrice = sellingPrice / secondaryQty;

  //     if (tertiaryQty && tertiaryQty > 0) {
  //       tertiarySellingPrice = secondarySellingPrice / tertiaryQty;
  //     }
  //   }

  //   return {
  //     primary: {
  //       unit: primaryUnit,
  //       purchasePrice: primaryPrice,
  //       sellingPrice: sellingPrice
  //     },
  //     secondary: {
  //       unit: secondaryUnit,
  //       purchasePrice: secondaryPrice,
  //       sellingPrice: secondarySellingPrice
  //     },
  //     tertiary: {
  //       unit: tertiaryUnit,
  //       purchasePrice: tertiaryPrice,
  //       sellingPrice: tertiarySellingPrice
  //     }
  //   };
  // }, [formData.packageInfo, formData.purchasePrice, formData.sellingPrice, calculatePrices]);

  useEffect(() => {
    if (product) {
      setFormData(product);
      setImagePreview(product.image_url || null);
    }
  }, [product]);

  // Fix untuk handler general input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | { target: { name: string; value: string | number } }) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleChangeByParent = (parent: string, field: string, value: string | number) => {
    setFormData((prev: any) => ({
      ...prev,
      [parent]: {
        ...prev[parent],   // 🔹 merge isi sebelumnya
        [field]: value,    // 🔹 overwrite hanya field yang berubah
      },
    }));
  };

  // Handler untuk select
  const handleSelectChange = (fieldName: string, value: string) => {
    setFormData({ ...formData, [fieldName]: value });
  };

  const handleSelectDrugRegulations = (fieldName: string, value: string) => {
    if (value === "NONE") {
      setFormData({ ...formData, [fieldName]: emptyDrugClass });
    }
    else {
      setFormData({ ...formData, [fieldName]: getDrugClassInfo(value) });
    }
    // if(value === "Obat Bebas"){
    //   console.log(getDrugClassInfo(DrugClassification.FREE), "VAL DRUG");
    // } else if(value === "Obat Bebas Terbatas"){
    //   console.log(DrugClassification.LIMITED_FREE, "VAL DRUG");
    // } else if(value === "Obat Keras"){
    //   console.log(DrugClassification.PRESCRIPTION, "VAL DRUG");
    // } else if(value === "Obat Psikotropika"){
    //   console.log(DrugClassification.PSYCHOTROPIC, "VAL DRUG");
    // } else if(value === "Obat Narkotika"){
    //   console.log(DrugClassification.NARCOTICS, "VAL DRUG");
    // }
  }

  // Handler untuk perubahan pada package info
  const handlePackageInfoChange = (parent: string, field: string, value: string | number) => {
    setFormData((prev: any) => ({
      ...prev,
      [parent]: {
        ...prev[parent],   // 🔹 merge isi sebelumnya
        [field]: value,    // 🔹 overwrite hanya field yang berubah
      },
    }));
  };

  // Handler untuk perubahan harga grup
  const handlePriceGroupChange = (customer_group_id: string, newBasePrice: number) => {
    setFormData((prev: any) => ({
      ...prev,
      product_prices: prev.product_prices.map((price: any) =>
        price.customer_group_id === customer_group_id
          ? {
            ...price,
            base_price: newBasePrice,
            final_price: newBasePrice - (newBasePrice * price.discount_percent) / 100, // auto hitung final price
            updated_at: new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString(), // update tanggal
          }
          : price
      ),
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImagePreview(URL.createObjectURL(file));
      setFormData({
        ...formData,
        image_url: file,
      });
    }
  };

  // const validateForm = (): boolean => {
  //   const newErrors: Record<string, string> = {};

  //   if (!formData.name.trim()) {
  //     newErrors.name = "Nama produk wajib diisi";
  //   }

  //   if (!formData.sku?.trim()) {
  //     newErrors.sku = "SKU produk wajib diisi";
  //   }

  //   if (!formData.categoryId) {
  //     newErrors.categoryId = "Kategori wajib dipilih";
  //   }

  //   if (!formData.unit.trim()) {
  //     newErrors.unit = "Unit produk wajib diisi";
  //   }

  //   if (Number(formData.purchasePrice) <= 0) {
  //     newErrors.purchasePrice = "Harga beli harus lebih dari 0";
  //   }

  //   if (Number(formData.sellingPrice) <= 0) {
  //     newErrors.sellingPrice = "Harga jual harus lebih dari 0";
  //   }

  //   if (Number(formData.sellingPrice) < Number(formData.purchasePrice)) {
  //     newErrors.sellingPrice = "Harga jual harus lebih besar dari harga beli";
  //   }

  //   // Validasi package info jika diaktifkan
  //   if (formData.packageInfo) {
  //     if (!formData.packageInfo.primaryUnit.trim()) {
  //       newErrors.primaryUnit = "Satuan kemasan utama wajib diisi";
  //     }

  //     if (formData.packageInfo.secondaryUnit && !formData.packageInfo.secondaryQty) {
  //       newErrors.secondaryQty = "Jumlah unit per kemasan sekunder wajib diisi";
  //     }

  //     if (formData.packageInfo.tertiaryUnit && !formData.packageInfo.tertiaryQty) {
  //       newErrors.tertiaryQty = "Jumlah unit per kemasan tersier wajib diisi";
  //     }
  //   }

  //   setErrors(newErrors);
  //   return Object.keys(newErrors).length === 0;
  // };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isFormValid) {
      const submitFormData = new FormData();
      submitFormData.append("tenant_id", formData.tenant_id);
      submitFormData.append("name", formData.name);
      submitFormData.append("sku", formData.sku);
      submitFormData.append("barcode", formData.barcode);
      submitFormData.append("brand", formData.brand);
      submitFormData.append("product_type", formData.product_type);
      submitFormData.append("rack_id", formData.rack_id);
      submitFormData.append("description", formData.description);
      if (formData.image_url instanceof File) {
        submitFormData.append("image_url", formData.image_url);
      } else {
        submitFormData.append("image_url", formData.image_url || "");
      }
      submitFormData.append("category_id", formData.category_id);
      submitFormData.append("manufacture_id", formData.manufacture_id);
      submitFormData.append("supplier_id", formData.supplier_id);
      submitFormData.append("min_stock", formData.min_stock);
      submitFormData.append("buffer_stock", formData.buffer_stock);
      submitFormData.append("max_stock", formData.max_stock);
      submitFormData.append("unit", formData.unit);
      submitFormData.append("requires_batch", formData.requires_batch);
      submitFormData.append("requires_expiry", formData.requires_expiry);
      submitFormData.append("is_active", formData.is_active);
      submitFormData.append("packaging_primary", JSON.stringify(formData.packaging_primary));
      submitFormData.append("packaging_secondary", JSON.stringify(formData.packaging_secondary));
      submitFormData.append("packaging_tertiary", JSON.stringify(formData.packaging_tertiary));
      submitFormData.append("drug_regulations", JSON.stringify(formData.drug_regulations));
      submitFormData.append("product_prices", JSON.stringify(formData.product_prices));
      submitFormData.append("buy_price", formData.buy_price);
      submitFormData.append("sell_price", formData.sell_price);
      onSubmit(submitFormData);
    }
    else {
      alert("Ada data yang belum terisi, mohon periksa form sebelum submit");
    }
  };

  // const formatNumber = (value: number): string => {
  //   return new Intl.NumberFormat('id-ID').format(value);
  // };

  // Format harga dalam Rupiah
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const handlePriceName = (groupID: any) => {
    if (groupID === "0199151a-6bdc-7bdc-a30d-4489b3357164") {
      return "Reguler";
    } else if (groupID === "0199151a-6bdc-7262-be3a-c43273a10734") {
      return "Member";
    } else if (groupID === "0199151a-6bdc-70e3-b751-427a79646548") {
      return "Grosir";
    } else if (groupID === "0199151a-6bdc-7bea-9719-8142041b16ba") {
      return "Reseller";
    } else if (groupID === "0199151a-6bdc-740b-b0a6-798772f30454") {
      return "VIP";
    } else {
      return "-";
    }
  }

  const handlePriceDescription = (groupID: any) => {
    if (groupID === "0199151a-6bdc-7bdc-a30d-4489b3357164") {
      return "Harga normal tanpa diskon";
    } else if (groupID === "0199151a-6bdc-7262-be3a-c43273a10734") {
      return "Diskon khusus untuk anggota";
    } else if (groupID === "0199151a-6bdc-70e3-b751-427a79646548") {
      return "Diskon untuk pembelian grosir";
    } else if (groupID === "0199151a-6bdc-7bea-9719-8142041b16ba") {
      return "Diskon khusus untuk reseller";
    } else if (groupID === "0199151a-6bdc-740b-b0a6-798772f30454") {
      return "Diskon untuk pelanggan VIP";
    } else {
      return "-";
    }
  }

  const isDrugRegulationEmpty = (reg: any) => {
    if (!reg) return true;
    return (
      !reg.drug_class &&
      !reg.requirements &&
      !reg.storage_requirements &&
      reg.requires_prescription === false
    );
  };

  useEffect(() => {
    console.log(formData);
  }, [formData])

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Tabs defaultValue="general" value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full justify-start mb-4 grid grid-cols-4 sm:flex">
          <TabsTrigger value="general" className="text-xs">Informasi Umum</TabsTrigger>
          <TabsTrigger value="packaging" className="text-xs">Kemasan & Satuan</TabsTrigger>
          <TabsTrigger value="pricing" className="text-xs">Harga</TabsTrigger>
          <TabsTrigger value="regulation" className="text-xs">Regulasi</TabsTrigger>
          <TabsTrigger value="details" className="text-xs">Deskripsi Produk</TabsTrigger>
        </TabsList>

        {/* Tab Content: Informasi Umum */}
        <TabsContent value="general" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nama Produk</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Masukkan nama produk"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sku">SKU</Label>
              <Input
                id="sku"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                placeholder="Masukkan SKU produk"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="barcode">Barcode</Label>
              <div className="relative">
                <Input
                  id="barcode"
                  name="barcode"
                  value={formData.barcode}
                  onChange={handleChange}
                  placeholder="Scan atau masukkan barcode"
                  className="pr-10"
                />
                <FaBarcode className="absolute right-3 top-3 text-gray-400" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="brand">Merk/Brand</Label>
              <Input
                id="brand"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                placeholder="Masukkan merk produk"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="categoryId">Kategori</Label>
              <Select
                value={formData.category_id}
                onValueChange={(value) => handleSelectChange("category_id", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category: any) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="productType">Jenis Produk</Label>
              <Select
                value={formData.product_type}
                onValueChange={(value) => handleSelectChange("product_type", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih jenis produk" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="generic">Generic</SelectItem>
                  <SelectItem value="ethical">Ethical</SelectItem>
                  <SelectItem value="otc">OTC (Over The Counter)</SelectItem>
                  <SelectItem value="branded">Branded</SelectItem>
                  <SelectItem value="herbal">Herbal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="racksID">Rak</Label>
              <Select
                value={formData.rack_id}
                onValueChange={(value) => handleSelectChange("rack_id", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih rak" />
                </SelectTrigger>
                <SelectContent>
                  {racks.map((rack: any) => (
                    <SelectItem key={rack.id} value={rack.id}>
                      {rack.rack_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="unit">Unit</Label>
              <Input
                id="unit"
                name="unit"
                type="text"
                value={formData.unit}
                onChange={(e) => handleChange({
                  target: {
                    name: 'unit',
                    value: e.target.value || ''
                  }
                })}
                placeholder="Masukkan unit contoh: tablet"
              />
            </div>
          </div>

          {/* <div className="space-y-2">
            <Label htmlFor="description">Deskripsi Produk</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Masukkan detail dan deskripsi produk"
              className="min-h-[100px]"
            />
          </div> */}

          <div className="space-y-2">
            <Label htmlFor="imageUrl">Gambar Produk</Label>
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 rounded-md border bg-gray-100 flex items-center justify-center overflow-hidden">
                {
                  imagePreview ?
                    <img src={imagePreview} alt={formData.name ?? 'Preview Image'} className="h-full w-full object-cover" />
                    :
                    formData.image_url ?
                      <img src={formData.image_url} alt={formData.name} className="h-full w-full object-cover" />
                      :
                      <FaCapsules className="h-8 w-8 text-amber-300" />
                }
              </div>
              <div className="flex-1">
                <Input
                  id="imageUpload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="w-full bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border-amber-200"
                  onClick={() => document.getElementById('imageUpload')?.click()}
                >
                  <FaUpload className="mr-2 h-4 w-4 text-amber-600" /> Upload Gambar
                </Button>
                <p className="text-xs text-gray-500 mt-1">Format: JPEG, PNG, atau GIF. Max: 2MB</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="manufacturerId">Manufacturer</Label>
              <Select
                value={formData.manufacture_id}
                onValueChange={(value) => handleSelectChange("manufacture_id", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih pabrikan" />
                </SelectTrigger>
                <SelectContent>
                  {manufactures.map((manufacturer: any) => (
                    <SelectItem key={manufacturer.id} value={manufacturer.id}>
                      {manufacturer.name} ({manufacturer.code ?? "-"})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplierId">Supplier</Label>
              <Select
                value={formData.supplier_id}
                onValueChange={(value) => handleSelectChange("supplier_id", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih supplier" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((supplier: any) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.name} ({supplier.supplier_code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="min_stock">Stok Minimum</Label>
              <Input
                id="min_stock"
                name="min_stock"
                type="number"
                value={formData.min_stock}
                onChange={(e) => handleChange({
                  target: {
                    name: 'min_stock',
                    value: parseFloat(e.target.value) || 0
                  }
                })}
                placeholder="Masukkan jumlah stok minimum"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="max_stock">Stok Maximum</Label>
              <Input
                id="max_stock"
                name="max_stock"
                type="number"
                value={formData.max_stock}
                onChange={(e) => handleChange({
                  target: {
                    name: 'max_stock',
                    value: parseFloat(e.target.value) || 0
                  }
                })}
                placeholder="Masukkan jumlah stok maximum"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="buffer_stock">Buffer Stok</Label>
              <Input
                id="buffer_stock"
                name="buffer_stock"
                type="number"
                value={formData.buffer_stock}
                onChange={(e) => handleChange({
                  target: {
                    name: 'buffer_stock',
                    value: parseFloat(e.target.value) || 0
                  }
                })}
                placeholder="Masukkan jumlah buffer stok"
              />
            </div>
          </div>
        </TabsContent>

        {/* Tab Content: Kemasan & Satuan */}
        <TabsContent value="packaging" className="space-y-4">
          {/* <div className="bg-blue-50 rounded-lg p-4 mb-4 text-sm text-blue-700 space-y-2">
            <div className="flex items-start">
              <FaInfoCircle className="h-5 w-5 mr-2 text-blue-500 mt-0.5" />
              <div>
                <p className="font-medium">Pengaturan Kemasan</p>
                <p>Atur berbagai tingkat kemasan (Box, Strip, Tablet), jumlah unit per kemasan, dan konversi harga.</p>
              </div>
            </div>
            <div className="flex items-center">
              <Switch
                id="calculate-prices"
                checked={calculatePrices}
                onCheckedChange={setCalculatePrices}
                className="mr-2"
              />
              <Label htmlFor="calculate-prices" className="font-semibold text-blue-700">
                Aktifkan konversi harga otomatis antar kemasan
              </Label>
            </div>
          </div> */}

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Tingkat Kemasan</CardTitle>
              <CardDescription>Tentukan hierarki kemasan dan relasi antar satuan</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Kemasan Utama (Box) */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pb-4 border-b border-gray-100">
                <div className="md:col-span-2">
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <FaBoxes className="h-4 w-4 text-orange-500 mr-2" />
                      <Label htmlFor="primaryUnit" className="font-medium">Kemasan Utama</Label>
                    </div>
                    <Select
                      value={formData.packaging_primary?.name ?? "__none"}
                      onValueChange={(value) => handlePackageInfoChange("packaging_primary", "name", value)}
                    >
                      <SelectTrigger className={errors.primaryUnit ? "border-red-500" : ""}>
                        <SelectValue placeholder="Pilih kemasan utama" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none">-- Tidak Ada --</SelectItem>
                        {mockProductUnits.filter(u => !u.isBaseUnit).map((unit) => (
                          <SelectItem key={unit.id} value={unit.name}>
                            {unit.name} ({unit.code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.primaryUnit && <p className="text-red-500 text-sm">{errors.primaryUnit}</p>}
                  </div>

                </div>

                <div className="md:col-span-2 flex items-center">
                  {formData.packaging_primary?.name && (
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <Label htmlFor="primaryQty">
                          Jumlah
                        </Label>
                      </div>
                      <Input
                        id="primaryQty"
                        name="primaryQty"
                        type="number"
                        value={formData.packaging_primary?.quantity}
                        onChange={(e) => handlePackageInfoChange("packaging_primary", "quantity", Number(e.target.value))}
                        placeholder="Contoh: 10"
                        min="1"
                        className={errors.primaryQty ? "border-red-500" : ""}
                      />
                      {errors.primaryQty && <p className="text-red-500 text-sm">{errors.primaryQty}</p>}
                    </div>
                  )}
                  {/* {unitPrices && (
                    <div className="px-3 py-2 bg-orange-50 rounded-md w-full text-center">
                      <div className="text-xs text-gray-500">Harga per {unitPrices.primary.unit}</div>
                      <div className="font-medium text-orange-700">
                        {formatCurrency(unitPrices.primary.purchasePrice)} / {formatCurrency(unitPrices.primary.sellingPrice)}
                      </div>
                    </div>
                  )} */}
                </div>
              </div>

              {/* Kemasan Sekunder (Strip/Blister) */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pb-4 border-b border-gray-100">
                <div className="md:col-span-2 space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <FaLayerGroup className="h-4 w-4 text-orange-500 mr-2" />
                      <Label htmlFor="secondaryUnit" className="font-medium">Kemasan Sekunder</Label>
                    </div>
                    <Select
                      value={formData.packaging_secondary?.name ?? "__none"}
                      onValueChange={(value) => handlePackageInfoChange("packaging_secondary", "name", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih kemasan sekunder (opsional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none">-- Tidak Ada --</SelectItem>
                        {mockProductUnits.filter(u => !u.isBaseUnit).map((unit) => (
                          <SelectItem key={unit.id} value={unit.name}>
                            {unit.name} ({unit.code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="md:col-span-2 flex items-center">
                  {formData.packaging_secondary?.name && (
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <Label htmlFor="secondaryQty">
                          Jumlah
                        </Label>
                      </div>
                      <Input
                        id="secondaryQty"
                        name="secondaryQty"
                        type="number"
                        value={formData.packaging_secondary?.quantity || ""}
                        onChange={(e) => handlePackageInfoChange("packaging_secondary", "quantity", Number(e.target.value))}
                        placeholder="Contoh: 10"
                        min="1"
                        className={errors.secondaryQty ? "border-red-500" : ""}
                      />
                      {errors.secondaryQty && <p className="text-red-500 text-sm">{errors.secondaryQty}</p>}
                    </div>
                  )}
                  {/* {unitPrices && formData.packageInfo?.secondaryUnit && (
                    <div className="px-3 py-2 bg-orange-50 rounded-md w-full text-center">
                      <div className="text-xs text-gray-500">
                        Harga per {unitPrices.secondary.unit}
                      </div>
                      <div className="font-medium text-orange-700">
                        {formatCurrency(unitPrices.secondary.purchasePrice)} / {formatCurrency(unitPrices.secondary.sellingPrice)}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        1 {formData.packageInfo?.primaryUnit} = {formData.packageInfo?.secondaryQty} {formData.packageInfo?.secondaryUnit}
                      </div>
                    </div>
                  )} */}
                </div>
              </div>

              {/* Kemasan Tersier (Tablet/Kaplet) */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2 space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <FaCapsules className="h-4 w-4 text-orange-500 mr-2" />
                      <Label htmlFor="tertiaryUnit" className="font-medium">Kemasan Tersier (Satuan Terkecil)</Label>
                    </div>
                    <Select
                      value={formData.packaging_tertiary?.name ?? "__none"}
                      onValueChange={(value) => handlePackageInfoChange("packaging_tertiary", "name", value)}
                      disabled={!formData.packaging_secondary?.name}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={formData.packaging_secondary?.name ? "Pilih kemasan tersier (opsional)" : "Pilih kemasan sekunder terlebih dahulu"} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none">-- Tidak Ada --</SelectItem>
                        {mockProductUnits.map((unit) => (
                          <SelectItem key={unit.id} value={unit.name}>
                            {unit.name} ({unit.code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="md:col-span-2 flex items-center">
                  {formData.packaging_secondary?.name && formData.packaging_tertiary?.name && (
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <Label htmlFor="tertiaryQty">
                          Jumlah
                        </Label>
                      </div>
                      <Input
                        id="tertiaryQty"
                        name="tertiaryQty"
                        type="number"
                        value={formData.packaging_tertiary?.quantity}
                        onChange={(e) => handlePackageInfoChange("packaging_tertiary", "quantity", Number(e.target.value))}
                        placeholder="Contoh: 10"
                        min="1"
                        className={errors.tertiaryQty ? "border-red-500" : ""}
                      />
                      {errors.tertiaryQty && <p className="text-red-500 text-sm">{errors.tertiaryQty}</p>}
                    </div>
                  )}
                  {/* {unitPrices && formData.packaging_tertiary?.quantity && (
                    <div className="px-3 py-2 bg-orange-50 rounded-md w-full text-center">
                      <div className="text-xs text-gray-500">
                        Harga per {unitPrices.tertiary.unit}
                      </div>
                      <div className="font-medium text-orange-700">
                        {formatCurrency(unitPrices.tertiary.purchasePrice)} / {formatCurrency(unitPrices.tertiary.sellingPrice)}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        1 {formData.packageInfo?.secondaryUnit} = {formData.packageInfo?.tertiaryQty} {formData.packageInfo?.tertiaryUnit}
                      </div>
                      <div className="text-xs text-gray-500">
                        1 {formData.packageInfo?.primaryUnit} = {
                          (formData.packageInfo?.secondaryQty || 0) * (formData.packageInfo?.tertiaryQty || 0)
                        } {formData.packageInfo?.tertiaryUnit}
                      </div>
                    </div>
                  )} */}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Content: Harga */}
        <TabsContent value="pricing" className="space-y-4">
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="space-y-2">
              <Label htmlFor="purchasePrice">Harga Beli (per {(formData.buy_price).toLocaleString('id-ID') || formData.unit})</Label>
              <Input
                id="buy_price"
                name="buy_price"
                type="number"
                value={formData.buy_price || ""}
                onChange={(e) => handleChange({
                  target: {
                    name: 'buy_price',
                    value: e.target.value ? parseFloat(e.target.value) : 0
                  }
                })}
                placeholder="Masukkan harga beli"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sell_price">Harga Jual (per {(formData.sell_price).toLocaleString('id-ID') || formData.unit})</Label>
              <Input
                id="sell_price"
                name="sell_price"
                type="number"
                value={formData.sell_price || ""}
                onChange={(e) => handleChange({
                  target: {
                    name: 'sell_price',
                    value: e.target.value ? parseFloat(e.target.value) : 0
                  }
                })}
                placeholder="Masukkan harga jual"
              />
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            <h3 className="text-amber-800 font-medium mb-2 flex items-center">
              <FaCalculator className="mr-2" /> Margin & Profit
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded p-3 shadow-sm">
                <div className="text-sm text-gray-500">Margin (%)</div>
                <div className="text-xl font-semibold text-amber-600">
                  {formData.buy_price && formData.buy_price > 0
                    ? (((formData.sell_price || 0) - formData.buy_price) / formData.buy_price * 100).toFixed(2)
                    : 0}%
                </div>
              </div>
              <div className="bg-white rounded p-3 shadow-sm">
                <div className="text-sm text-gray-500">Profit per Unit</div>
                <div className="text-xl font-semibold text-green-600">
                  Rp {((formData.sell_price || 0) - (formData.buy_price || 0)).toLocaleString('id-ID')}
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-medium mb-3">Harga Berdasarkan Grup</h3>
            <div className="space-y-4">
              {formData.product_prices.map((group: any, index: number) => (
                <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                  <div className="w-1/3">
                    <div className="font-medium text-gray-700">{handlePriceName(group.customer_group_id)}</div>
                    <div className="text-sm text-gray-500">{handlePriceDescription(group.customer_group_id)}</div>
                  </div>
                  <div className="w-1/3">
                    <Input
                      type="number"
                      placeholder={`Harga untuk ${handlePriceName(group.customer_group_id)}`}
                      value={group.base_price || ''}
                      onChange={(e) => {
                        const value = e.target.value ? Number(e.target.value) : 0;
                        handlePriceGroupChange(group.customer_group_id, value);
                      }}
                    />
                  </div>
                  <div className="w-1/3 text-right">
                    <div className="text-sm text-gray-500">Diskon dari harga reguler</div>
                    <div className="font-medium text-amber-600">
                      {group.discount_percent ? `${Number(group.discount_percent)}%` : "0%"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Tab Content: Regulasi */}
        <TabsContent value="regulation" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Informasi Regulasi</CardTitle>
                  <CardDescription>
                    Atur informasi regulasi obat seperti golongan obat dan persyaratan penjualan
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Golongan Obat */}
              <div className="space-y-1.5">
                <div className="flex items-center">
                  <Label htmlFor="drugClassification" className="text-base font-medium mr-2">
                    Golongan Obat
                  </Label>
                  <FaInfoCircle className="text-gray-400 hover:text-gray-600 cursor-help h-4 w-4"
                    title="Pilih golongan obat sesuai regulasi BPOM Indonesia" />
                </div>

                <Select
                  value={formData.drug_regulations.drug_class || ""}
                  onValueChange={(value) => handleSelectDrugRegulations("drug_regulations", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih Golongan Obat" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NONE">Tidak Diklasifikasi</SelectItem>
                    <SelectItem value={DrugClassification.FREE}>
                      Obat Bebas (Lingkaran Hijau)
                    </SelectItem>
                    <SelectItem value={DrugClassification.LIMITED_FREE}>
                      Obat Bebas Terbatas (Lingkaran Biru)
                    </SelectItem>
                    <SelectItem value={DrugClassification.PRESCRIPTION}>
                      Obat Keras (Lingkaran Merah K)
                    </SelectItem>
                    <SelectItem value={DrugClassification.PSYCHOTROPIC}>
                      Obat Psikotropika (Tanda +)
                    </SelectItem>
                    <SelectItem value={DrugClassification.NARCOTICS}>
                      Obat Narkotika (Tanda +)
                    </SelectItem>
                  </SelectContent>
                </Select>

                {/* {formData.drug_regulations && formData.drug_regulations !== "" && (
                  <div className="mt-2 p-3 bg-orange-50 rounded-md border border-orange-200">
                    <p className="text-sm text-orange-700">
                      <span className="font-medium mr-2">Persyaratan:</span>
                      {getDrugClassInfo(formData.drug_regulations)?.requirements || "Tidak ada persyaratan khusus"}
                    </p>
                  </div>
                )} */}
                {!isDrugRegulationEmpty(formData.drug_regulations) && (
                  <div className="mt-2 p-3 bg-orange-50 rounded-md border border-orange-200">
                    <p className="text-sm text-orange-700">
                      <span className="font-medium mr-2">Persyaratan:</span>
                      {formData.drug_regulations.requirements || "Tidak ada persyaratan khusus"}
                    </p>
                  </div>
                )}
              </div>

              {/* Resep Wajib */}
              <div className="flex items-start space-x-3 p-4 border rounded-md">
                <div className="flex-1">
                  <Label htmlFor="requiresPrescription" className="text-base font-medium">
                    Wajib Resep Dokter
                  </Label>
                  <p className="text-sm text-gray-500">
                    Produk ini memerlukan resep dokter untuk penjualan
                  </p>
                </div>
                <Switch
                  id="requiresPrescription"
                  checked={formData.drug_regulations.requires_prescription || false}
                  onCheckedChange={(checked) => {
                    setFormData((prev: any) => ({
                      ...prev,
                      drug_regulations: {
                        ...prev.drug_regulations,
                        requires_prescription: checked,
                      },
                    }));
                  }}
                />
              </div>

              {/* Persyaratan Penyimpanan */}
              <div className="space-y-1.5">
                <Label htmlFor="storageRequirements" className="text-base font-medium">
                  Persyaratan Penyimpanan (Ubah Deskripsi Jika Diperlukan)
                </Label>
                <Textarea
                  id="storageRequirements"
                  name="storageRequirements"
                  value={formData.drug_regulations.storage_requirements || ""}
                  onChange={(e) => handleChangeByParent("drug_regulations", "storage_requirements", e.target.value)}
                  placeholder="Contoh: Simpan pada suhu ruangan, hindari sinar matahari langsung"
                  className="h-24"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Content: Detail Tambahan */}
        <TabsContent value="details" className="space-y-4">
          <Card>
            {/* <CardHeader className="pb-3">
              <CardTitle className="text-lg">Detail Tambahan</CardTitle>
              <CardDescription>Informasi lainnya tentang produk</CardDescription>
            </CardHeader> */}
            <CardContent className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="description">Deskripsi Lengkap Produk</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Deskripsi lengkap produk, indikasi, manfaat, dll."
                  rows={6}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end space-x-3 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          <FaTimes className="mr-2 h-4 w-4" /> Batal
        </Button>
        <Button
          type="submit"
          disabled={!isFormValid}
          className={`bg-blue-600 hover:bg-blue-700 ${!isFormValid ? "opacity-50 cursor-not-allowed" : ""
            }`}
        >
          <FaSave className="mr-2 h-4 w-4" /> Simpan
        </Button>
      </div>
    </form>
  );
};

export default ProductForm;
