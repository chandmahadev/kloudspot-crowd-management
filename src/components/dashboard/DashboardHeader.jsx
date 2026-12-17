import alertIcon from '../../assets/alert.png'
import languageIcon from '../../assets/Sort by.png'
import menuIcon from '../../assets/menu-line-horizontal.svg'
import profileAvatar from '../../assets/myprofile.png'
import SiteDropdown from './SiteDropdown'

function DashboardHeader({
  onMenuClick,
  sites,
  sitesStatus,
  sitesError,
  selectedSiteId,
  onSelectSite,
  onRetrySites,
  alertsPanelOpen = false,
  onNotificationsClick,
}) {
  return (
    <header className="sticky top-0 z-20 flex h-[64px] items-center justify-between gap-2 border-b border-[#E4E8EB] bg-white px-3 sm:gap-3 sm:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          type="button"
          className="shrink-0 rounded-md p-1.5 text-[#2C3238] hover:bg-[#F3F5F6] lg:hidden"
          aria-label="Open menu"
          onClick={onMenuClick}
        >
          <img src={menuIcon} alt="" className="h-5 w-5 brightness-0" />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden font-medium text-[#2C3238] sm:inline">
            Crowd Solutions
          </span>
          <span className="hidden text-[#C5CBD0] sm:inline">|</span>

          <SiteDropdown
            sites={sites}
            status={sitesStatus}
            error={sitesError}
            selectedSiteId={selectedSiteId}
            onSelectSite={onSelectSite}
            onRetry={onRetrySites}
          />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-3 md:gap-4">
        <button
          type="button"
          className="flex h-8 shrink-0 items-center justify-center sm:h-10"
          aria-label="Language"
        >
          <img
            src={languageIcon}
            alt=""
            className="h-8 w-auto object-contain sm:h-10"
          />
        </button>

        <button
          type="button"
          className="relative shrink-0 rounded-full p-1 hover:bg-[#F3F5F6]"
          aria-label="Notifications"
          aria-expanded={alertsPanelOpen}
          aria-haspopup="dialog"
          onClick={onNotificationsClick}
        >
          <img src={alertIcon} alt="" className="h-7 w-7 object-contain" />
        </button>

        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full sm:h-9 sm:w-9"
          aria-label="User profile"
        >
          <img
            src={profileAvatar}
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </header>
  )
}

export default DashboardHeader
