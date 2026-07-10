$file = "c:\Users\Administrator\Desktop\solyminxorders\solyminxorders\src\App.js"
$content = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

# Fix garbled emojis and symbols in SalesTracker section
$replacements = @{
    # Currency symbol
    'â‚±{analytics.totalRevenue.toLocaleString()}'  = '₱{analytics.totalRevenue.toLocaleString()}'
    'â‚±{Math.round(analytics.avgOrderValue).toLocaleString()}' = '₱{Math.round(analytics.avgOrderValue).toLocaleString()}'
    'â‚±{c.revenue.toLocaleString()}'               = '₱{c.revenue.toLocaleString()}'
    'â‚±{data.revenue.toLocaleString()}'             = '₱{data.revenue.toLocaleString()}'
    # times symbol
    '{count}Ã—'                                      = '{count}×'
    # stat icons
    '>ðŸ"¦<'                                          = '>📦<'
    '>ðŸ''°<'                                          = '>💰<'
    '>ðŸ"ˆ<'                                          = '>📈<'
    '>ðŸ''¥<'                                          = '>👥<'
    # headings
    '>ðŸ† Best Selling'                              = '>🏆 Best Selling'
    '>ðŸ"… Monthly'                                   = '>📅 Monthly'
    '>âœ¨ Top Returning'                              = '>✨ Top Returning'
    '>ðŸ"ˆ Analytics will'                            = '>📈 Analytics will'
    '>ðŸ"Š Marketing'                                 = '>📊 Marketing'
    # search icon
    '>ðŸ"<'                                           = '>🔍<'
    # transaction log heading
    '>ðŸ"œ Order Transaction'                         = '>📜 Order Transaction'
    # platform names
    "'ðŸ'¬ Messenger'"                                = "'💬 Messenger'"
    "'ðŸŽµ TikTok'"                                   = "'🎵 TikTok'"
    "'ðŸ"¸ Instagram'"                                = "'📸 Instagram'"
    "'ðŸš¶ Walk-in'"                                  = "'🚶 Walk-in'"
    '`ðŸ"± ${platform}`'                              = '`📱 ${platform}`'
}

foreach ($old in $replacements.Keys) {
    $new = $replacements[$old]
    $content = $content.Replace($old, $new)
}

[System.IO.File]::WriteAllText($file, $content, [System.Text.Encoding]::UTF8)
Write-Host "Emoji encoding fixed!"
