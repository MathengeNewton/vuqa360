module.exports = {
    apps: [
        {
            name: 'Sideways Live API service',
            script: 'server.js',
            instances: 1, 
            exec_mode: 'cluster', 
            watch: true,
            env: {
                NODE_ENV: 'production',
                PORT: 5000,
            },
        },
        ],
    };
