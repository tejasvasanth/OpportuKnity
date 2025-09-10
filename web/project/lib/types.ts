// Chat interface based on the database schema
export interface Chat {
  id: string;
  chat_id: string;
  sender_id: string | null;
  message: string | null;
  created_at: string | null;
  amount_funded: number | null;
  receiver_id: string | null;
}

// Chat conversation grouping interface
export interface ChatConversation {
  chat_id: string;
  participant_id: string;
  participant_name: string;
  participant_type: 'student' | 'sponsor';
  last_message: string | null;
  last_message_time: string | null;
  created_at: string;
}

// Message creation interface
export interface CreateChatMessage {
  chat_id: string;
  sender_id: string;
  receiver_id: string;
  message: string;
  amount_funded?: number;
}

// Student interface (if not already defined)
export interface Student {
  id: string;
  name: string;
  age: number;
  gender: string;
  location: string;
  field_of_study: string;
  attendance_percentage: number;
  marks_percentage: number;
  remedial_program_participation: boolean;
  monthly_credits: number;
  redeemed_this_month: number;
  parent_id: string;
  career_goal: string;
  amount: number;
  amount_required: number;
  amount_received: number;
  video_url?: string;
  image_url?: string;
}

// User interface for authentication
export interface User {
  id: string;
  name: string;
  email?: string;
  type: 'sponsor' | 'student';
}