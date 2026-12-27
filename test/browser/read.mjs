// What the browser computed for one element, or for its ::before.
export const style = (page, selector, name, pseudo) => page.locator(selector).evaluate(
    (element, [property, part]) => getComputedStyle(element, part)[property], [name, pseudo]);

export const box = (page, selector) => page.locator(selector).evaluate(element => {
    const { left, right, top, bottom, width, height } = element.getBoundingClientRect();
    return { left, right, top, bottom, width, height };
});
