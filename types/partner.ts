export type PartnerStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Partner {
  id: string;
  businessName: string;
  description: string;
  location: string;
  latitude: number;
  longitude: number;
  phoneNumber: string;
  email: string;
  address: string;
  website?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  image?: string | null;
  status: PartnerStatus;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  reviewedAt?: Date | null;
}

export interface PartnerWork {
  id: string;
  title: string;
  description: string;
  images: string[];
  category: string;
  tags: string[];
  createdAt: string;
}
