import { createStore, combineReducers } from 'redux';
import { FORM_SET, POINTS_SET, POINTS_ADD } from './utils';

function pointFormReducer(state = { x: "0", y: "0", r: "1" }, action) {
    switch (action.type) {
        case FORM_SET:
            return { ...state, ...action.payload };
        default:
            return state;
    }
}

function pointsReducer(state = { items: [] }, action) {
    switch (action.type) {
        case POINTS_SET:
            return { ...state, items: action.payload };
        case POINTS_ADD:
            return { ...state, items: [action.payload, ...state.items] };
        default:
            return state;
    }
}

const store = createStore(
    combineReducers({
        pointForm: pointFormReducer,
        points: pointsReducer
    })
);

export default store;
