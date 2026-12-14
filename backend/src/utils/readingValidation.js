export const READING_SLOTS = [
    "MORNING",
    "AFTER_BREAKFAST",
    "AFTER_LUNCH",
    "AFTER_DINNER",
] ;

export const isValidDate = (date) => {
    if(typeof date !== "string") {
        return false;
    }

    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsedDate = new Date (`${date}T00:00:00.000Z`);

    return (
        !Number.isNaN(parsedDate.getTime()) && 
        parsedDate.toISOString().slice(0, 10) === date
    );     
};

export const isFutureDate = (date) => {
    const today= new Date().toISOString().slice(0,10);

    return date>today;
};

export const isValidReadingValue = (value) => {
    return (
        Number.isInteger(value) && 
        value >= 40 && 
        value <= 600
    );
};

export const isValidSlot = (slot) => {
    return READING_SLOTS.includes(slot);
};