/** 要放进 <script type="application/json"> 的资料：把 < 换掉，内容里就算有 </script> 也不会把标签提早关掉 */
export const jsonForScript = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');
