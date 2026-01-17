/**
 * 时间转换工具函数
 */

/**
 * 时分秒对象接口
 */
export interface TimeParts {
  hours: number
  minutes: number
  seconds: number
}

/**
 * 将秒数转换为时分秒对象
 * @param totalSeconds 总秒数
 * @returns 时分秒对象
 */
export function secondsToTimeParts(totalSeconds: number): TimeParts {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return {
    hours,
    minutes,
    seconds,
  }
}

/**
 * 将时分秒对象转换为总秒数
 * @param timeParts 时分秒对象
 * @returns 总秒数
 */
export function timePartsToSeconds(timeParts: TimeParts): number {
  return timeParts.hours * 3600 + timeParts.minutes * 60 + timeParts.seconds
}

/**
 * 格式化时分秒为字符串（用于显示）
 * @param timeParts 时分秒对象
 * @returns 格式化后的字符串，如 "01:23:45"
 */
export function formatTimeParts(timeParts: TimeParts): string {
  const pad = (num: number) => String(num).padStart(2, '0')
  return `${pad(timeParts.hours)}:${pad(timeParts.minutes)}:${pad(timeParts.seconds)}`
}
