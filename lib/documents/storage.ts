import 'server-only';
// Implement this contract only after private storage is configured. Keys must
// never be rendered to clients; authorize ownership before requesting a URL.
export interface PrivateDocumentStorage {
  upload(input:{key:string;body:Uint8Array;contentType:string}):Promise<void>;
  downloadUrl(key:string,expiresInSeconds:number):Promise<string>;
}
export function documentStorage():PrivateDocumentStorage|null {return null;}
