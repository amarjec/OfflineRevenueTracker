import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getFinancialYearAprToMar,
  getMonthly31Rows,
  getReportContextByDate,
  getDailyDetailsForReport,
} from '../db/repositories';
import {toYMD, isFinancialYearEnd, isLastDayOfMonth, nowAfter2200} from '../utils/date';
import {sendBrevoEmail} from './brevo';
import {dailyHtml, monthly31Html, yearlyAprMarHtml} from './reportTemplates';

const KEYS = {
  daily: 'report_last_daily',
  monthly: 'report_last_monthly',
  yearly: 'report_last_yearly',
};

const safeGet = async key => (await AsyncStorage.getItem(key)) || '';

export const runReportDispatchIfDue = async (nowDate = new Date()) => {
  // 1. Only run if it is 10:00 PM (22:00) or later
  if (!nowAfter2200(nowDate)) {
    return;
  }

  const today = toYMD(nowDate);

  // 2. DAILY REPORT
  const lastDaily = await safeGet(KEYS.daily);
  if (lastDaily !== today) {
    try {
      const daily = await getReportContextByDate(today);
      const dailyDetails = await getDailyDetailsForReport(today);
      await sendBrevoEmail({
        subject: `Daily Business Report - ${today}`,
        htmlContent: dailyHtml(daily, dailyDetails),
      });
      await AsyncStorage.setItem(KEYS.daily, today);
      console.log('Daily report sent successfully for', today);
    } catch (e) {
      console.log('Failed to send daily report:', e);
    }
  }

  // 3. MONTHLY REPORT (Last day of the month)
  if (isLastDayOfMonth(nowDate)) {
    const monthlyKey = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}`;
    const lastMonthly = await safeGet(KEYS.monthly);
    if (lastMonthly !== monthlyKey) {
      try {
        const rows = await getMonthly31Rows(nowDate.getFullYear(), nowDate.getMonth());
        await sendBrevoEmail({
          subject: `Monthly Report - ${monthlyKey}`,
          htmlContent: monthly31Html(nowDate.getFullYear(), nowDate.getMonth(), rows),
        });
        await AsyncStorage.setItem(KEYS.monthly, monthlyKey);
        console.log('Monthly report sent successfully for', monthlyKey);
      } catch (e) {
        console.log('Failed to send monthly report:', e);
      }
    }
  }

  // 4. YEARLY REPORT (March 31st for Financial Year)
  if (isFinancialYearEnd(nowDate)) {
    const fyStart = nowDate.getFullYear() - 1;
    const fyLabel = `${fyStart}-${nowDate.getFullYear()}`;
    const lastYearly = await safeGet(KEYS.yearly);
    if (lastYearly !== fyLabel) {
      try {
        const rows = await getFinancialYearAprToMar(nowDate);
        await sendBrevoEmail({
          subject: `Yearly Financial Report (Apr-Mar) - ${fyLabel}`,
          htmlContent: yearlyAprMarHtml(fyLabel, rows),
        });
        await AsyncStorage.setItem(KEYS.yearly, fyLabel);
        console.log('Yearly report sent successfully for', fyLabel);
      } catch (e) {
        console.log('Failed to send yearly report:', e);
      }
    }
  }
};