import Elysia from "elysia"
import { SettingRepo } from "../db/repo/setting"
import { UserRepo } from "../db/repo/user"
import { settingTable } from "../db/schema/setting"
import { userTable } from "../db/schema/user"
import { tree } from "../shared/const"

export const repoPlugin = new Elysia({ name: tree.plugins.repo.name }).decorate(
	"repositories",
	{
		setting: new SettingRepo(settingTable),
		user: new UserRepo(userTable)
	}
)
