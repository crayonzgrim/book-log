// ============================================
// Core Entity Types (MVP)
// ============================================

// User
export interface User {
  id: string;
  email: string;
  createdAt: string;
}

// Group
export interface Group {
  id: string;
  name: string;
  inviteCode: string;
  createdBy: string;
  createdAt: string;
}

// Book
export type BookSource = 'KYOBO' | 'GOOGLE';

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  thumbnailUrl: string;
  source: BookSource;
}

// ReadingLog
export type ReadingStatus = 'READING' | 'STOPPED' | 'FINISHED';
export type ProgressType = 'PAGE' | 'PERCENT';

export interface ReadingLog {
  id: string;
  userId: string;
  groupId: string;
  bookId: string;
  status: ReadingStatus;
  progressValue: number;
  progressType: ProgressType;
  memo: string;
  updatedAt: string;
}

// Vote
export interface Vote {
  id: string;
  groupId: string;
  bookId: string;
  userId: string;
  createdAt: string;
}

// Post (게시글/독후감)
export type PostType = 'REVIEW' | 'GENERAL';

export interface Post {
  id: string;
  groupId: string;
  userId: string;
  bookId?: string;
  type: PostType;
  title: string;
  content: string; // JSON (Novel editor content)
  createdAt: string;
  updatedAt: string;
}

export interface PostWithUser extends Post {
  user: User;
  book?: Book;
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  message: string;
  code?: string;
}

// ============================================
// Auth Types
// ============================================

export interface RequestOtpRequest {
  email: string;
}

export interface VerifyOtpRequest {
  email: string;
  code: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// ============================================
// Group Types
// ============================================

export interface CreateGroupRequest {
  name: string;
}

export interface JoinGroupRequest {
  inviteCode: string;
}

// ============================================
// ReadingLog Types
// ============================================

export interface CreateReadingLogRequest {
  groupId: string;
  bookId: string;
  status: ReadingStatus;
  progressValue: number;
  progressType: ProgressType;
  memo?: string;
}

export interface UpdateReadingLogRequest {
  status?: ReadingStatus;
  progressValue?: number;
  progressType?: ProgressType;
  memo?: string;
}

// ============================================
// Vote Types
// ============================================

export interface CreateVoteRequest {
  groupId: string;
  bookId: string;
}

// ============================================
// UI/Component Types
// ============================================

export interface ReadingLogWithBook extends ReadingLog {
  book: Book;
}

export interface ReadingLogWithUser extends ReadingLog {
  user: User;
}

export interface ReadingLogWithBookAndUser extends ReadingLog {
  book: Book;
  user: User;
}

export interface BookWithVotes extends Book {
  votes: Vote[];
  voteCount: number;
  hasUserVoted: boolean;
}

export interface GroupWithMembers extends Group {
  members: User[];
  memberCount: number;
}
