import 'react-native-gesture-handler';
import React, {useEffect} from 'react';
import {AppState} from 'react-native';
import AppNavigator from './navigation/AppNavigator';
import {initDatabase} from './db/database';
import {initBackgroundWorker} from './services/background';
import {runReportDispatchIfDue} from './services/reportScheduler';

export default function App() {
  useEffect(() => {
    let appStateSub;

    const bootstrap = async () => {
      await initDatabase();
      await initBackgroundWorker();
      await runReportDispatchIfDue(new Date());

      appStateSub = AppState.addEventListener('change', nextState => {
        if (nextState === 'active') {
          runReportDispatchIfDue(new Date()).catch(err => console.log('report dispatch failed on foreground', err));
        }
      });
    };

    bootstrap().catch(err => console.log('bootstrap error', err));

    return () => {
      if (appStateSub) {
        appStateSub.remove();
      }
    };
  }, []);

  return <AppNavigator />;
}
