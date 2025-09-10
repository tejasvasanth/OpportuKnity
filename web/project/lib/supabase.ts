import { createClient } from '@supabase/supabase-js';
import { Chat, ChatConversation, CreateChatMessage } from './types';

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Create a mock client if environment variables are not set or contain placeholder values
const isConfigured = supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl !== 'https://placeholder.supabase.co' && 
  supabaseAnonKey !== 'placeholder-key' && 
  supabaseAnonKey !== 'your_supabase_anon_key_here' && 
  !supabaseUrl.includes('placeholder') && 
  !supabaseAnonKey.includes('placeholder');

// For development, we'll use a local storage based system to simulate database operations
const isDevelopment = process.env.NODE_ENV === 'development';
export const supabase = isConfigured ? createClient(supabaseUrl, supabaseAnonKey) : null;

// Local storage based user management for development
class LocalUserManager {
  private getUsers(): User[] {
    if (typeof window === 'undefined') return [];
    const users = localStorage.getItem('hackthegap_users');
    return users ? JSON.parse(users) : [];
  }

  private saveUsers(users: User[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('hackthegap_users', JSON.stringify(users));
  }

  private getSponsors(): Sponsor[] {
    if (typeof window === 'undefined') return [];
    const sponsors = localStorage.getItem('hackthegap_sponsors');
    return sponsors ? JSON.parse(sponsors) : [];
  }

  private saveSponsors(sponsors: Sponsor[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('hackthegap_sponsors', JSON.stringify(sponsors));
  }

  userExists(name: string): boolean {
    const users = this.getUsers();
    return users.some(user => user.name.toLowerCase() === name.toLowerCase());
  }

  createUser(userData: { name: string; password: string }): User {
    const users = this.getUsers();
    const newUser: User = {
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: userData.name.trim(),
      email: `${userData.name.toLowerCase().replace(/\s+/g, '')}@temp.com`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    users.push(newUser);
    this.saveUsers(users);
    return newUser;
  }

  findUser(userId: string): User | null {
    const users = this.getUsers();
    return users.find(user => user.id === userId || user.name === userId) || null;
  }

  findSponsor(sponsorId: string): Sponsor | null {
    const sponsors = this.getSponsors();
    return sponsors.find(sponsor => sponsor.sponsor_id === sponsorId) || null;
  }

  createSponsor(sponsorId: string): Sponsor {
    const sponsors = this.getSponsors();
    const newSponsor: Sponsor = {
      id: `sponsor-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      sponsor_id: sponsorId,
      name: `Sponsor ${sponsorId}`,
      email: `${sponsorId.toLowerCase()}@sponsor.com`,
      total_sponsored: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    sponsors.push(newSponsor);
    this.saveSponsors(sponsors);
    return newSponsor;
  }
}

const localUserManager = new LocalUserManager();

// Database types
export interface User {
  id: string;
  name: string;
  email?: string;
  created_at: string;
  updated_at: string;
}

export interface Sponsor {
  id: string;
  sponsor_id: string;
  name: string;
  email?: string;
  total_sponsored: number;
  created_at: string;
  updated_at: string;
}

export interface Student {
  id: string;
  name: string;
  attendance_pct: number | null;
  marks_pct: number | null;
  remedial_participation: boolean | null;
  monthly_credits: number | null;
  redeemed_this_month: number | null;
  parent_id: string | null;
  career_goal: string | null;
  amount: number | null;
  amount_required: number | null;
  amount_received: number | null;
  gender: string | null;
  password: string | null;
  email: string | null;
}

// User registration function
export async function registerUser(userData: { name: string; password: string }) {
  try {
    // If Supabase is not configured, use local storage with duplicate checking
    if (!supabase) {
      // Check for duplicate username
      if (localUserManager.userExists(userData.name)) {
        return {
          success: false,
          error: 'Username already exists. Please choose a different name.',
        };
      }

      const newUser = localUserManager.createUser(userData);
      return {
        success: true,
        user: newUser,
        message: 'Account created successfully! (Development Mode)',
      };
    }

    // First, create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: `${userData.name.toLowerCase().replace(/\s+/g, '')}@temp.com`, // Temporary email
      password: userData.password,
    });

    if (authError) {
      throw new Error(`Authentication error: ${authError.message}`);
    }

    if (!authData.user) {
      throw new Error('User creation failed');
    }

    // Then, create sponsor profile in Sponsors table
    const { data: profileData, error: profileError } = await supabase
      .from('Sponsors')
      .insert([
        {
          id: authData.user.id,
          name: userData.name.trim(),
        },
      ])
      .select()
      .single();

    if (profileError) {
      // If profile creation fails, we should clean up the auth user
      await supabase.auth.admin.deleteUser(authData.user.id);
      throw new Error(`Profile creation error: ${profileError.message}`);
    }

    return {
      success: true,
      user: profileData,
      message: 'Account created successfully!',
    };
  } catch (error) {
    console.error('Registration error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Registration failed',
    };
  }
}

// User login function - updated to use user ID instead of sponsor_id
export async function loginUser(userId: string) {
  try {
    // If Supabase is not configured, use local storage
    if (!supabase) {
      let user = localUserManager.findUser(userId);
      
      // If user doesn't exist, create a new one
      if (!user) {
        user = localUserManager.createUser({ name: userId, password: '' });
      }
      
      return {
        success: true,
        user: user,
        message: `Welcome back, ${user.name}! (Development Mode)`,
      };
    }

    const { data, error } = await supabase
      .from('Sponsors')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      throw new Error(`User not found: ${error.message}`);
    }

    return {
      success: true,
      user: data,
      message: `Welcome back, ${data.name}!`,
    };
  } catch (error) {
    console.error('User login error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Login failed',
    };
  }
}

// Keep the original sponsor login function for backward compatibility
export async function loginSponsor(sponsorId: string) {
  try {
    // If Supabase is not configured, use local storage
    if (!supabase) {
      let sponsor = localUserManager.findSponsor(sponsorId);
      
      // If sponsor doesn't exist, create a new one
      if (!sponsor) {
        sponsor = localUserManager.createSponsor(sponsorId);
      }
      
      return {
        success: true,
        sponsor: sponsor,
        message: `Welcome back, ${sponsor.name}! (Development Mode)`,
      };
    }

    const { data, error } = await supabase
      .from('sponsors')
      .select('*')
      .eq('sponsor_id', sponsorId)
      .single();

    if (error) {
      throw new Error(`Sponsor not found: ${error.message}`);
    }

    return {
      success: true,
      sponsor: data,
      message: `Welcome back, ${data.name}!`,
    };
  } catch (error) {
    console.error('Sponsor login error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Login failed',
    };
  }
}

// Mock student data for demo purposes
export const mockStudents: Student[] = [
  {
    id: '1',
    name: 'Alex Thompson',
    attendance_pct: 95,
    marks_pct: 92,
    remedial_participation: false,
    monthly_credits: 100,
    redeemed_this_month: 25,
    parent_id: null,
    career_goal: 'Software Engineer',
    amount: 15000,
    amount_required: 50000,
    amount_received: 15000,
    gender: 'Female',
    password: null,
  },
  {
    id: '2',
    name: 'Jordan Williams',
    attendance_pct: 92,
    marks_pct: 88,
    remedial_participation: true,
    monthly_credits: 80,
    redeemed_this_month: 40,
    parent_id: null,
    career_goal: 'Automotive Engineer',
    amount: 20000,
    amount_required: 45000,
    amount_received: 20000,
    gender: 'Male',
    password: null,
  },
  {
    id: '3',
    name: 'Casey Martinez',
    attendance_pct: 98,
    marks_pct: 96,
    remedial_participation: false,
    monthly_credits: 120,
    redeemed_this_month: 15,
    parent_id: null,
    career_goal: 'Pediatrician',
    amount: 30000,
    amount_required: 75000,
    amount_received: 30000,
    gender: 'Female',
    password: null,
  },
  {
    id: '4',
    name: 'Vikram Sharma',
    attendance_pct: 89,
    marks_pct: 85,
    remedial_participation: true,
    monthly_credits: 90,
    redeemed_this_month: 30,
    parent_id: null,
    career_goal: 'Data Scientist',
    amount: 12000,
    amount_required: 40000,
    amount_received: 12000,
    gender: 'Male',
    password: null,
  }
];

// Get all students with filtering
export async function getStudents(filters?: {
  location?: string;
  minPerformance?: number;
  minAttendance?: number;
  maxAmount?: number;
  remedialProgram?: boolean;
}) {
  try {
    // If Supabase is not configured, return mock data
    if (!supabase) {
      let filteredStudents = [...mockStudents];
      
      if (filters) {
        if (filters.minPerformance) {
          filteredStudents = filteredStudents.filter(s => (s.marks_pct || 0) >= filters.minPerformance!);
        }
        if (filters.minAttendance) {
          filteredStudents = filteredStudents.filter(s => (s.attendance_pct || 0) >= filters.minAttendance!);
        }
        if (filters.maxAmount) {
          filteredStudents = filteredStudents.filter(s => (s.amount_required || 0) <= filters.maxAmount!);
        }
        if (filters.remedialProgram !== undefined) {
          filteredStudents = filteredStudents.filter(s => s.remedial_participation === filters.remedialProgram);
        }
      }
      
      return {
        success: true,
        students: filteredStudents,
      };
    }

    let query = supabase.from('Students').select('*');

    if (filters) {
      if (filters.minPerformance) {
        query = query.gte('marks_pct', filters.minPerformance);
      }
      if (filters.minAttendance) {
        query = query.gte('attendance_pct', filters.minAttendance);
      }
      if (filters.maxAmount) {
        query = query.lte('amount_required', filters.maxAmount);
      }
      if (filters.remedialProgram !== undefined) {
        query = query.eq('remedial_participation', filters.remedialProgram);
      }
    }

    const { data, error } = await query;

    if (error) {
      throw new Error(`Failed to fetch students: ${error.message}`);
    }

    return {
      success: true,
      students: data || [],
    };
  } catch (error) {
    console.error('Get students error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch students',
      students: mockStudents, // Fallback to mock data
    };
  }
}

// Chat Functions

// Local storage based chat management for development
class LocalChatManager {
  private getChats(): Chat[] {
    if (typeof window === 'undefined') return [];
    const chats = localStorage.getItem('hackthegap_chats');
    return chats ? JSON.parse(chats) : [];
  }

  private saveChats(chats: Chat[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('hackthegap_chats', JSON.stringify(chats));
  }

  createMessage(messageData: CreateChatMessage): Chat {
    const chats = this.getChats();
    const newMessage: Chat = {
      id: crypto.randomUUID(),
      chat_id: messageData.chat_id,
      sender_id: messageData.sender_id,
      receiver_id: messageData.receiver_id,
      message: messageData.message,
      created_at: new Date().toISOString(),
      amount_funded: messageData.amount_funded || null,
    };
    chats.push(newMessage);
    this.saveChats(chats);
    return newMessage;
  }

  getConversations(userId: string): ChatConversation[] {
    const chats = this.getChats();
    const userChats = chats.filter(chat => 
      chat.sender_id === userId || chat.receiver_id === userId
    );

    const conversationMap = new Map<string, ChatConversation>();
    
    userChats.forEach(chat => {
      const otherUserId = chat.sender_id === userId ? chat.receiver_id : chat.sender_id;
      if (!otherUserId) return;

      if (!conversationMap.has(chat.chat_id)) {
        conversationMap.set(chat.chat_id, {
          chat_id: chat.chat_id,
          participant_id: otherUserId,
          participant_name: `User ${otherUserId.slice(-4)}`,
          participant_type: otherUserId.startsWith('student') ? 'student' : 'sponsor',
          last_message: null,
          last_message_time: null,
          messages: [],
        });
      }

      const conversation = conversationMap.get(chat.chat_id)!;
      conversation.messages.push(chat);
      
      if (!conversation.last_message_time || 
          (chat.created_at && chat.created_at > conversation.last_message_time)) {
        conversation.last_message = chat.message;
        conversation.last_message_time = chat.created_at;
      }
    });

    return Array.from(conversationMap.values())
      .map(conv => ({
        ...conv,
        messages: conv.messages.sort((a, b) => 
          new Date(a.created_at || '').getTime() - new Date(b.created_at || '').getTime()
        )
      }))
      .sort((a, b) => 
        new Date(b.last_message_time || '').getTime() - new Date(a.last_message_time || '').getTime()
      );
  }

  getChatMessages(chatId: string): Chat[] {
    const chats = this.getChats();
    return chats
      .filter(chat => chat.chat_id === chatId)
      .sort((a, b) => new Date(a.created_at || '').getTime() - new Date(b.created_at || '').getTime());
  }
}

const localChatManager = new LocalChatManager();

// Create a new chat conversation
export async function createChatConversation(sponsorId: string, studentId: string) {
  try {
    // Generate a proper UUID for the chat ID
    const chatId = crypto.randomUUID();
    
    if (!supabase) {
      return {
        success: true,
        chat_id: chatId,
      };
    }

    // Chat conversations are created implicitly when first message is sent
    return {
      success: true,
      chat_id: chatId,
    };
  } catch (error) {
    console.error('Create chat conversation error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create chat conversation',
    };
  }
}

// Create a new chat message
export async function createChatMessage(messageData: CreateChatMessage) {
  try {
    if (!supabase) {
      const newMessage = localChatManager.createMessage(messageData);
      return {
        success: true,
        message: newMessage,
      };
    }

    const messageId = crypto.randomUUID();
    
    const { data, error } = await supabase
      .from('Chat')
      .insert({
        id: messageId,
        chat_id: messageData.chat_id,
        sender_id: messageData.sender_id,
        receiver_id: messageData.receiver_id,
        message: messageData.message,
        amount_funded: messageData.amount_funded || null,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create message: ${error.message}`);
    }

    return {
      success: true,
      message: data,
    };
  } catch (error) {
    console.error('Create message error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create message',
    };
  }
}

// Get all conversations for a user
export async function getUserConversations(userId: string) {
  try {
    if (!supabase) {
      const conversations = localChatManager.getConversations(userId);
      return {
        success: true,
        conversations,
      };
    }

    const { data, error } = await supabase
      .from('Chat')
      .select('*')
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch conversations: ${error.message}`);
    }

    // Group messages by chat_id and create conversation objects
    const conversationMap = new Map<string, ChatConversation>();
    
    data?.forEach((chat: Chat) => {
      const otherUserId = chat.sender_id === userId ? chat.receiver_id : chat.sender_id;
      if (!otherUserId) return;

      if (!conversationMap.has(chat.chat_id)) {
        conversationMap.set(chat.chat_id, {
          chat_id: chat.chat_id,
          participant_id: otherUserId,
          participant_name: `User ${otherUserId.slice(-4)}`,
          participant_type: otherUserId.startsWith('student') ? 'student' : 'sponsor',
          last_message: null,
          last_message_time: null,
          messages: [],
        });
      }

      const conversation = conversationMap.get(chat.chat_id)!;
      conversation.messages.push(chat);
      
      if (!conversation.last_message_time || 
          (chat.created_at && chat.created_at > conversation.last_message_time)) {
        conversation.last_message = chat.message;
        conversation.last_message_time = chat.created_at;
      }
    });

    const conversations = Array.from(conversationMap.values())
      .map(conv => ({
        ...conv,
        messages: conv.messages.sort((a, b) => 
          new Date(a.created_at || '').getTime() - new Date(b.created_at || '').getTime()
        )
      }))
      .sort((a, b) => 
        new Date(b.last_message_time || '').getTime() - new Date(a.last_message_time || '').getTime()
      );

    return {
      success: true,
      conversations,
    };
  } catch (error) {
    console.error('Get conversations error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch conversations',
      conversations: [],
    };
  }
}

// Get messages for a specific chat
export async function getChatMessages(chatId: string) {
  try {
    if (!supabase) {
      const messages = localChatManager.getChatMessages(chatId);
      return {
        success: true,
        messages,
      };
    }

    const { data, error } = await supabase
      .from('Chat')
      .select('*')
      .eq('chat_id', chatId)
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(`Failed to fetch messages: ${error.message}`);
    }

    return {
      success: true,
      messages: data || [],
    };
  } catch (error) {
    console.error('Get messages error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch messages',
      messages: [],
    };
  }
}

// Create a default "Hello! How are you?" message
export async function createDefaultMessage(sponsorId: string, studentId: string) {
  // Generate a proper UUID for the chat ID
  const chatId = crypto.randomUUID();
  
  return await createChatMessage({
    chat_id: chatId,
    sender_id: sponsorId,
    receiver_id: studentId,
    message: "Hello! How are you?",
  });
}

// Calculate funding progress
export function calculateFundingProgress(amountReceived: number, requiredSponsorship: number): number {
  if (requiredSponsorship === 0) return 0;
  return Math.min((amountReceived / requiredSponsorship) * 100, 100);
}

// Format career aspiration
export function formatCareerAspiration(name: string, careerGoal: string): string {
  return `${name} aspires to become a ${careerGoal}`;
}

// Local storage based swipe management for development
class LocalSwipeManager {
  private getSwipes(): any[] {
    if (typeof window === 'undefined') return [];
    const swipes = localStorage.getItem('hackthegap_swipes');
    return swipes ? JSON.parse(swipes) : [];
  }

  private saveSwipes(swipes: any[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('hackthegap_swipes', JSON.stringify(swipes));
  }

  createSwipe(sponsorId: string, studentId: string, action: 'like' | 'pass') {
    const swipes = this.getSwipes();
    const newSwipe = {
      id: Date.now(),
      sponsor_id: sponsorId,
      student_id: studentId,
      sponsor: action === 'like',
      created_at: new Date().toISOString(),
    };
    swipes.push(newSwipe);
    this.saveSwipes(swipes);
    return newSwipe;
  }

  getSponsorSwipes(sponsorId: string) {
    const swipes = this.getSwipes();
    return swipes.filter(swipe => swipe.sponsor_id === sponsorId && swipe.sponsor === true);
  }
}

const localSwipeManager = new LocalSwipeManager();

// Swipe functionality
export async function createSwipe(sponsorId: string, studentId: string, action: 'like' | 'pass') {
  try {
    if (!supabase) {
      // In development mode, store swipe in localStorage
      const swipe = localSwipeManager.createSwipe(sponsorId, studentId, action);
      if (action === 'like') {
        await createDefaultMessage(sponsorId, studentId);
      }
      return {
        success: true,
        data: swipe,
        message: action === 'like' ? 'Match created! You can now chat with this student.' : 'Student passed.',
      };
    }

    const { data, error } = await supabase
      .from('Swipe')
      .insert({
        sponsor_id: sponsorId,
        student_id: studentId,
        sponsor: action === 'like',
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create swipe: ${error.message}`);
    }

    // If it's a like, create a chat conversation
    if (action === 'like') {
      const chatResult = await createChatConversation(sponsorId, studentId);
      if (chatResult.success) {
        // Create initial welcome message
        await createChatMessage({
          chat_id: chatResult.chat_id!,
          sender_id: studentId,
          receiver_id: sponsorId,
          message: `Hi! Thank you for sponsoring my education. I'm excited to share my journey with you!`
        });
      }
    }

    return {
      success: true,
      data,
      message: action === 'like' ? 'Match created! You can now chat with this student.' : 'Student passed.',
    };
  } catch (error) {
    console.error('Create swipe error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create swipe',
    };
  }
}

// Update student funding
export async function updateStudentFunding(studentId: string, additionalAmount: number) {
  try {
    if (!supabase) {
      // In development mode, update mock data
      const studentIndex = mockStudents.findIndex(s => s.id === studentId);
      if (studentIndex !== -1) {
        mockStudents[studentIndex].amount_received = (mockStudents[studentIndex].amount_received || 0) + additionalAmount;
      }
      return {
        success: true,
        student: mockStudents[studentIndex],
        message: 'Student funding updated successfully (Development Mode)',
      };
    }

    // Get current student data
    const { data: currentStudent, error: fetchError } = await supabase
      .from('Students')
      .select('amount_received')
      .eq('id', studentId)
      .single();

    if (fetchError) {
      throw new Error(`Failed to fetch student: ${fetchError.message}`);
    }

    const newAmountReceived = (currentStudent.amount_received || 0) + additionalAmount;

    // Update student funding
    const { data, error } = await supabase
      .from('Students')
      .update({ amount_received: newAmountReceived })
      .eq('id', studentId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update student funding: ${error.message}`);
    }

    return {
      success: true,
      student: data,
      message: 'Student funding updated successfully',
    };
  } catch (error) {
    console.error('Update student funding error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update student funding',
    };
  }
}

// Get sponsor's swipes with chat information
export async function getSponsorSwipes(sponsorId: string) {
  try {
    if (!supabase) {
      // Get actual swipes from localStorage
      const userSwipes = localSwipeManager.getSponsorSwipes(sponsorId);
      
      // Transform swipes to include student names and chat info
      const transformedSwipes = userSwipes.map(swipe => {
        const student = mockStudents.find(s => s.id === swipe.student_id);
        return {
          ...swipe,
          chat_id: `chat-${swipe.sponsor_id}-${swipe.student_id}-${new Date(swipe.created_at).getTime()}`,
          student_name: student?.name || 'Unknown Student',
          action: swipe.sponsor ? 'like' as const : 'pass' as const
        };
      });
      
      return {
        success: true,
        swipes: transformedSwipes,
      };
    }

    const { data, error } = await supabase
      .from('Swipe')
      .select('*')
      .eq('sponsor_id', sponsorId)
      .eq('sponsor', true);

    if (error) {
      throw new Error(`Failed to fetch swipes: ${error.message}`);
    }

    // Get student names separately to avoid relationship issues
    const studentIds = [...new Set((data || []).map(swipe => swipe.student_id))];
    const { data: students } = await supabase
      .from('Students')
      .select('id, name')
      .in('id', studentIds);
    
    const studentMap = new Map(students?.map(s => [s.id, s.name]) || []);
    
    // Transform data to include chat_id and action
    const transformedSwipes = (data || []).map(swipe => ({
      ...swipe,
      chat_id: crypto.randomUUID(), // Generate proper UUID for chat_id
      student_name: studentMap.get(swipe.student_id) || 'Unknown Student',
      action: swipe.sponsor ? 'like' as const : 'pass' as const
    }));

    return {
      success: true,
      swipes: transformedSwipes,
    };
  } catch (error) {
    console.error('Get sponsor swipes error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch swipes',
      swipes: [],
    };
  }
}