
export interface Batch {
    id: number;
    quantity: number;
    expirationDate: string | null;

}

export interface Product {
    id: number;
    name: string;
    category: string;
    minStock: number;
    totalStock: number;
    availableStock: number;
    lowStock: boolean;
    hasExpired: boolean;
    hasExpiringSoon: boolean;
    batches: Batch[];
}

export interface ProductResponse {
    totalProduct: number;
    totalPages: number;
    currentPage: number;
    products: Product[];
    summary: Summary;
}

export interface Summary {
    total: number;
    lowStock: number;
    expiringSoon: number;
    expired: number;
}

export interface ProductFormData {
    name: string;
    category: string;
    minStock: number;
}