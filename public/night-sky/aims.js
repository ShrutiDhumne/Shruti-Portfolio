/**
 * Where the round lens on the front page looks, so its middle always shows something worth seeing.
 * still: how far across the still picture, in percent. at: [from this second of the preview, how far across, zoom (1.14 if left out)].
 */
export const aims = {
  'sales-call-tracker': { still: 42, at: [[0, 30], [4.6, 40], [10, 60], [15.4, 71], [27.5, 37]] },
  'ad-attribution-platform': { still: 64, at: [[0, 40, 1.08], [3.2, 63], [6.6, 36], [13.4, 65], [17.9, 38], [22.2, 63], [26.2, 40, 1.08]] },
  'operations-command-center': { still: 65, at: [[0, 50], [6.6, 62], [8.5, 33], [12.2, 66], [23.6, 33], [27.2, 50]] },
  'customer-journey-portal': { still: 35, at: [[0, 29], [4.7, 50], [6.8, 33], [10.8, 66], [18.1, 40], [22.6, 62], [26, 35]] },
  'company-knowledge-assistant': { still: 38, at: [[0, 50], [3.4, 38.5]] },
  'coach-scheduling-portal': { still: 63, at: [[0, 67], [10, 41], [13.4, 70], [20.9, 58], [27, 68]] },
  'automatic-ads': { still: 50, at: [[0, 44], [6.4, 50]] },
  'compliance-screening-system': { still: 65, at: [[0, 34], [6.8, 64], [10.5, 37], [16, 34], [18.8, 62], [21.7, 49]] },
};
