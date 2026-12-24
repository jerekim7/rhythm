export const WORKSPACE_PATH="/app";
const implicitKeys=["access_token","refresh_token","expires_in","expires_at","token_type","provider_token","provider_refresh_token","type"] as const;
const errorKeys=["error","error_code","error_description"] as const;
function parse(value:string){return new URLSearchParams(value.replace(/^[?#]/,""))}
function isError(params:URLSearchParams){return errorKeys.some(key=>params.has(key))}
export function workspaceReturnUrl(origin:string){return new URL(WORKSPACE_PATH,origin).href}
export function isAuthReturn(search:string,hash:string){
  const query=parse(search), fragment=parse(hash);
  return [query,fragment].some(p=>isError(p)||p.has("access_token")||p.has("refresh_token")||p.has("code"));
}
// Existing Rhythm OAuth uses an implicit fragment. Only recognized callback
// fields are transferred, only to a fixed same-origin app path, never as a query.
export function legacyAuthReturnPath(search:string,hash:string):string|null{
  if(!isAuthReturn(search,hash))return null;
  const query=parse(search),fragment=parse(hash);
  if(isError(query)||isError(fragment)||!fragment.get("access_token")||!fragment.get("refresh_token")||!fragment.get("expires_in")||!fragment.get("token_type"))return WORKSPACE_PATH+"#error=sign_in_failed";
  const forwarded=new URLSearchParams();
  for(const key of implicitKeys){const value=fragment.get(key);if(value)forwarded.set(key,value)}
  return WORKSPACE_PATH+"#"+forwarded.toString();
}
