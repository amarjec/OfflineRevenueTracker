const { withProjectBuildGradle } = require('expo/config-plugins');

module.exports = function withAndroidForceCore(config) {
  return withProjectBuildGradle(config, config => {
    config.modResults.contents += `
allprojects {
    configurations.all {
        resolutionStrategy {
            force 'androidx.core:core:1.15.0'
            force 'androidx.core:core-ktx:1.15.0'
        }
    }
}
`;
    return config;
  });
};
