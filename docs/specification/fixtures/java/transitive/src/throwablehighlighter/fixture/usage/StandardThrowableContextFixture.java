package throwablehighlighter.fixture.usage;

import java.nio.file.NoSuchFileException;
import java.sql.SQLException;

public final class StandardThrowableContextFixture {

    public void execute(boolean fileMissing) throws SQLException, NoSuchFileException {
        try {
            if (fileMissing) {
                throw new NoSuchFileException("input.txt");
            }

            throw new SQLException("Database unavailable");
        } catch (SQLException | NoSuchFileException failure) {
            throw failure;
        }
    }
}
