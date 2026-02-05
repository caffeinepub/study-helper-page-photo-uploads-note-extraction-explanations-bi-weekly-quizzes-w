import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface KeyPoint {
    id: bigint;
    explanation: string;
    createdAt: Time;
    text: string;
    author: Principal;
    textId: bigint;
}
export type Time = bigint;
export interface PageMetadata {
    id: bigint;
    title: string;
    subject: string;
    createdAt: Time;
    author: Principal;
    image: ExternalBlob;
}
export interface QuizResult {
    id: bigint;
    createdAt: Time;
    author: Principal;
    score: bigint;
    totalQuestions: bigint;
    correctAnswers: bigint;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addKeyPoint(textId: bigint, text: string, explanation: string): Promise<bigint>;
    addTextExtraction(pageId: bigint, title: string, extractedText: string, keyPassages: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deletePage(pageId: bigint): Promise<boolean>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getPagesByAuthorAndSubject(author: Principal, subject: string): Promise<Array<PageMetadata>>;
    getUserKeyPoints(author: Principal): Promise<Array<[bigint, KeyPoint]>>;
    getUserPages(author: Principal): Promise<Array<[bigint, PageMetadata]>>;
    getUserPoints(user: Principal): Promise<bigint>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserQuizzes(author: Principal): Promise<Array<[bigint, QuizResult]>>;
    isCallerAdmin(): Promise<boolean>;
    isQuizAvailable(lastQuizTime: Time): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveQuizResult(score: bigint, totalQuestions: bigint, correctAnswers: bigint): Promise<bigint>;
    uploadPageMetadata(title: string, subject: string, image: ExternalBlob): Promise<bigint>;
}
