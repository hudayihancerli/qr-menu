let useMongo = false;

function setUseMongo(value) {
    useMongo = Boolean(value);
}

function isMongoEnabled() {
    return useMongo;
}

function createModelProxy(mongooseModel, mockModel) {
    return new Proxy(mongooseModel, {
        get(target, prop, receiver) {
            if (!isMongoEnabled() && prop in mockModel) {
                const member = mockModel[prop];
                return typeof member === 'function' ? member.bind(mockModel) : member;
            }
            return Reflect.get(target, prop, receiver);
        }
    });
}

module.exports = {
    setUseMongo,
    isMongoEnabled,
    createModelProxy
};
