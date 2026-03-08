import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import {runReportDispatchIfDue} from './reportScheduler';

const REPORT_TASK = 'offline-revenue-report-task';

if (!TaskManager.isTaskDefined(REPORT_TASK)) {
  TaskManager.defineTask(REPORT_TASK, async () => {
    try {
      await runReportDispatchIfDue(new Date());
      return BackgroundFetch.BackgroundFetchResult.NewData;
    } catch (error) {
      console.log('Background task failed', error);
      return BackgroundFetch.BackgroundFetchResult.Failed;
    }
  });
}

export const initBackgroundWorker = async () => {
  const status = await BackgroundFetch.getStatusAsync();
  if (status === BackgroundFetch.BackgroundFetchStatus.Restricted || status === BackgroundFetch.BackgroundFetchStatus.Denied) {
    return;
  }

  const isRegistered = await TaskManager.isTaskRegisteredAsync(REPORT_TASK);
  if (!isRegistered) {
    await BackgroundFetch.registerTaskAsync(REPORT_TASK, {
      minimumInterval: 15 * 60,
      stopOnTerminate: false,
      startOnBoot: true,
    });
  }
};
