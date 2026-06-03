/** 获取全局 ZEGO 引擎实例 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getZego(): any {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (window as any).zg
}

/** 读取全局视频设置 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getWindowVideoSettings(): any {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (window as any).currentVideoSettings
}

/** 读取全局屏幕视频设置 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getWindowScreenVideoSettings(): any {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (window as any).currentScreenVideoSettings || (window as any).currentVideoSettings
}
